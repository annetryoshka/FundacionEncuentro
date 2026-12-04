import { screen, waitFor } from '@testing-library/react'
import type userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { MENSAJE_CUENTA_SIN_ACCESO, peticion } from '../../api/cliente'
import { CONTRASENA_DEMO } from '../../api/simulado/servidor'
import { CARPETA_DE_SOFIA, CUENTAS, fallarUnaVez, llamadas, montarApp } from '../../test/montarApp'

/**
 * FE-230 · Navegación y mensajes de sesión y permisos.
 * Complementa Sesion.test.tsx (logout, Atrás, recarga, inactividad), que ya cubre FE-20 a FE-27.
 */
describe('FE-230 · sesión y permisos', () => {
  type Usuario = ReturnType<typeof userEvent.setup>

  async function entrarComo(usuario: Usuario, correo: string) {
    await usuario.type(screen.getByLabelText('Correo electrónico'), correo)
    await usuario.type(screen.getByLabelText('Contraseña'), CONTRASENA_DEMO)
    await usuario.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
  }

  /** El backend deja de aceptar la sesión: el token vence y el refresh tampoco sirve. */
  function vencerSesion(fetchEspia: Awaited<ReturnType<typeof montarApp>>['fetchEspia']) {
    const simulado = fetchEspia.getMockImplementation()!
    fetchEspia.mockImplementation((entrada, init) => {
      const ruta = new URL(String(entrada), 'http://x').pathname
      if (ruta === '/api/auth/login') return simulado(entrada, init)
      if (ruta === '/api/auth/refresh' || ruta === '/api/auth/me') {
        return Promise.resolve(Response.json({ message: 'Sesión inválida o expirada' }, { status: 401 }))
      }
      return simulado(entrada, init)
    })
    return () => fetchEspia.mockImplementation(simulado)
  }

  it('si la cuenta se desactiva con la sesión abierta, cierra la sesión local y lo explica', async () => {
    const { fetchEspia } = await montarApp('/carpetas', 'direccion')
    await screen.findByText('14 carpetas')
    const simulado = fetchEspia.getMockImplementation()!
    fetchEspia.mockImplementation((entrada, init) =>
      new URL(String(entrada), 'http://x').pathname === '/api/auth/me'
        ? Promise.resolve(Response.json({ message: MENSAJE_CUENTA_SIN_ACCESO, statusCode: 403 }, { status: 403 }))
        : simulado(entrada, init),
    )

    await expect(peticion('/auth/me')).rejects.toMatchObject({ estado: 403 })

    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()
    expect(screen.getByText(/Tu cuenta ya no tiene acceso al sistema/)).toBeInTheDocument()
    expect(screen.queryByText('14 carpetas')).not.toBeInTheDocument()
    expect(sessionStorage.getItem('fundacion-encuentro:refresh')).toBeNull()
    // No se intentó "arreglar" con una renovación: no es un token vencido.
    expect(llamadas(fetchEspia, 'POST', '/api/auth/refresh')).toHaveLength(0)
  })

  it('un 403 de permiso en una pantalla no cierra la sesión ni ofrece reintentar', async () => {
    const { usuario, fetchEspia } = await montarApp('/inicio', 'direccion')
    fallarUnaVez(fetchEspia, 'GET', '/api/gastos', 403)

    await usuario.click(screen.getByRole('link', { name: 'Gastos' }))

    expect(await screen.findByText(/Tu cuenta no tiene permiso para esta acción/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/inicio')
    expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cerrar sesión' })).toBeInTheDocument()
    expect(sessionStorage.getItem('fundacion-encuentro:refresh')).not.toBeNull()
  })

  it('un error de red sí ofrece reintentar y recupera la pantalla', async () => {
    const { usuario, fetchEspia } = await montarApp('/inicio', 'direccion')
    fallarUnaVez(fetchEspia, 'GET', '/api/gastos')

    await usuario.click(screen.getByRole('link', { name: 'Gastos' }))
    await usuario.click(await screen.findByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByRole('heading', { name: 'Gastos del mes' })).toBeInTheDocument()
    expect(screen.queryByText(/No hay conexión/)).not.toBeInTheDocument()
  })

  it('tras una sesión vencida, otra persona entra al inicio y no a la carpeta que estaba abierta', async () => {
    const { usuario, fetchEspia } = await montarApp(`/carpetas/${CARPETA_DE_SOFIA}`, 'direccion')
    await screen.findByRole('heading', { name: /Mariana Gutiérrez Paz/ })
    const restaurar = vencerSesion(fetchEspia)

    await expect(peticion('/auth/me')).rejects.toMatchObject({ estado: 401 })
    expect(await screen.findByText('Tu sesión terminó. Vuelve a iniciar sesión.')).toBeInTheDocument()
    restaurar()

    await entrarComo(usuario, CUENTAS.carla)

    expect(await screen.findByRole('button', { name: 'Cerrar sesión' })).toBeInTheDocument()
    await waitFor(() =>
      expect(screen.queryByRole('heading', { name: /Mariana Gutiérrez Paz/ })).not.toBeInTheDocument(),
    )
    expect(screen.getAllByText(/Carla Rojas/).length).toBeGreaterThan(0)
    expect(llamadas(fetchEspia, 'GET', `/api/carpetas/${CARPETA_DE_SOFIA}`)).toHaveLength(1)
  })

  it('tras una sesión vencida, la misma persona vuelve a la pantalla donde estaba', async () => {
    const { usuario, fetchEspia } = await montarApp(`/carpetas/${CARPETA_DE_SOFIA}`, 'direccion')
    await screen.findByRole('heading', { name: /Mariana Gutiérrez Paz/ })
    const restaurar = vencerSesion(fetchEspia)

    await expect(peticion('/auth/me')).rejects.toMatchObject({ estado: 401 })
    await screen.findByText('Tu sesión terminó. Vuelve a iniciar sesión.')
    restaurar()

    await entrarComo(usuario, CUENTAS.direccion)

    expect(await screen.findByRole('heading', { name: /Mariana Gutiérrez Paz/ })).toBeInTheDocument()
  })

  it('al cerrar sesión a propósito, quien entra después empieza en el inicio', async () => {
    const { usuario, fetchEspia } = await montarApp(`/carpetas/${CARPETA_DE_SOFIA}`, 'direccion')
    await screen.findByRole('heading', { name: /Mariana Gutiérrez Paz/ })

    await usuario.click(screen.getByRole('button', { name: 'Cerrar sesión' }))
    await screen.findByRole('heading', { name: 'Iniciar sesión' })
    await entrarComo(usuario, CUENTAS.direccion)

    await screen.findByRole('button', { name: 'Cerrar sesión' })
    expect(screen.queryByRole('heading', { name: /Mariana Gutiérrez Paz/ })).not.toBeInTheDocument()
    expect(llamadas(fetchEspia, 'GET', `/api/carpetas/${CARPETA_DE_SOFIA}`)).toHaveLength(1)
  })
})
