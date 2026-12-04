import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CARPETA_DE_SOFIA, llamadas, montarApp } from '../../test/montarApp'

describe('FE-222 · verificación de la ficha ampliada', () => {
  const rutaApi = (seccion: string) => `/api/carpetas/${CARPETA_DE_SOFIA}/${seccion}`

  it('una ficha anterior muestra «Sin registro», cancelar no envía nada y guardar conserva lo anterior', async () => {
    const { usuario, fetchEspia } = await montarApp(`/carpetas/${CARPETA_DE_SOFIA}/diagnostico`, 'sofia')
    expect(await screen.findByText('Entrevista inicial ficticia con la familia.')).toBeInTheDocument()
    expect(screen.getAllByText('Sin registro').length).toBeGreaterThanOrEqual(2)

    await usuario.click(screen.getByRole('button', { name: 'Editar ficha' }))
    expect(screen.getByLabelText('Información complementaria (opcional)')).toHaveValue('')
    await usuario.type(screen.getByLabelText('Información complementaria (opcional)'), 'Texto que se descarta')
    await usuario.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(screen.queryByText('Texto que se descarta')).not.toBeInTheDocument()
    expect(llamadas(fetchEspia, 'PUT', rutaApi('diagnostico'))).toHaveLength(0)

    await usuario.click(screen.getByRole('button', { name: 'Editar ficha' }))
    expect(screen.getByLabelText('Información complementaria (opcional)')).toHaveValue('')
    await usuario.type(screen.getByLabelText('Información complementaria (opcional)'), 'Complemento FE-222')
    await usuario.type(screen.getByLabelText('Historia de eventos significativos (opcional)'), 'Mudanza ficticia FE-222')
    await usuario.click(screen.getByRole('button', { name: 'Guardar ficha' }))
    await screen.findByText('Ficha de diagnóstico guardada.')
    expect(screen.getByText('Entrevista inicial ficticia con la familia.')).toBeInTheDocument()
    expect(screen.getByText('Dificultades de comunicación en el sistema familiar.')).toBeInTheDocument()

    await usuario.click(screen.getByRole('link', { name: /Volver a la carpeta/ }))
    await usuario.click(await screen.findByRole('link', { name: 'Ver diagnóstico' }))
    expect(await screen.findByText('Complemento FE-222')).toBeInTheDocument()
    expect(screen.getByText('Mudanza ficticia FE-222')).toBeInTheDocument()
    expect(screen.getByText('Dificultades de comunicación en el sistema familiar.')).toBeInTheDocument()
  })

  it('familiar y contacto guardan niveles distintos, cancelar no los cambia y se conservan al reabrir', async () => {
    const { usuario, fetchEspia } = await montarApp(`/carpetas/${CARPETA_DE_SOFIA}/familia`, 'sofia')
    const tarjeta = async (nombre: string) => within((await screen.findByRole('heading', { name: nombre })).closest('li')!)
    const nivelDe = async (nombre: string) => (await tarjeta(nombre)).getByText('Nivel de educación').nextElementSibling?.textContent
    expect(await nivelDe('Padre QA')).toBe('Sin dato')

    await usuario.click(screen.getByRole('button', { name: 'Editar composición' }))
    await usuario.type(screen.getAllByLabelText('Nivel de educación')[0], 'Descartado')
    await usuario.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(screen.queryByText('Descartado')).not.toBeInTheDocument()
    expect(llamadas(fetchEspia, 'PUT', rutaApi('familia'))).toHaveLength(0)

    await usuario.click(screen.getByRole('button', { name: 'Editar composición' }))
    await usuario.type(screen.getAllByLabelText('Nivel de educación')[0], 'Bachillerato')
    await usuario.click(screen.getByRole('button', { name: 'Agregar integrante' }))
    const ultima = (lista: HTMLElement[]) => lista[lista.length - 1]
    await usuario.selectOptions(ultima(screen.getAllByLabelText('Parentesco respecto del paciente')), 'contacto')
    await usuario.type(ultima(screen.getAllByLabelText('Nombre completo')), 'Contacto FE-222')
    await usuario.type(ultima(screen.getAllByLabelText('Nivel de educación')), 'Formación técnica')
    await usuario.click(screen.getByRole('button', { name: 'Guardar composición' }))
    await screen.findByText('Composición familiar guardada.')

    await usuario.click(screen.getByRole('link', { name: /Volver a la carpeta/ }))
    await usuario.click(await screen.findByRole('link', { name: 'Ver composición familiar' }))
    expect(await nivelDe('Padre QA')).toBe('Bachillerato')
    expect(await nivelDe('Contacto FE-222')).toBe('Formación técnica')
    expect((await tarjeta('Contacto FE-222')).getByText('Contacto de referencia (sin parentesco)')).toBeInTheDocument()
    expect(await nivelDe('Madre QA')).toBe('Sin dato')
    expect((await tarjeta('Madre QA')).getByText('Comerciante')).toBeInTheDocument()
  })
})
