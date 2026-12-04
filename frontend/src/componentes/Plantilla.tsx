import { useId, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { useSesion } from '../features/auth/sesion'
import { BotonAyuda } from '../features/recorridos/BotonAyuda'
import type { Rol } from '../features/auth/tipos'
import { nombreRol } from '../features/usuarios/tipos'
import { Icono, type NombreIcono } from './iconos'
import { Logo, PieContacto } from './marca'
import { useDesplazamientoHorizontal } from './useDesplazamientoHorizontal'

interface Seccion {
  ruta: string
  nombre: string
  icono: NombreIcono
  roles: Rol[]
}

/** Menú principal. Cada sección solo aparece para los roles que pueden usarla. */
const SECCIONES: Seccion[] = [
  { ruta: '/inicio', nombre: 'Inicio', icono: 'casa', roles: ['administrador', 'terapeuta', 'marketing'] },
  { ruta: '/carpetas', nombre: 'Carpetas', icono: 'carpeta', roles: ['administrador', 'terapeuta'] },
  { ruta: '/investigacion', nombre: 'Investigación', icono: 'libro', roles: ['administrador', 'terapeuta'] },
  { ruta: '/difusion', nombre: 'Difusión', icono: 'megafono', roles: ['administrador', 'marketing'] },
  { ruta: '/articulos', nombre: 'Artículos', icono: 'informe', roles: ['administrador', 'marketing'] },
  { ruta: '/indicadores', nombre: 'Indicadores', icono: 'grafico', roles: ['administrador'] },
  { ruta: '/gastos', nombre: 'Gastos', icono: 'pago', roles: ['administrador'] },
  { ruta: '/usuarios', nombre: 'Cuentas del personal', icono: 'personas', roles: ['administrador'] },
]

/** FE-43 · Estructura común de las pantallas internas: cabecera con menú por rol, contenido y pie. */
export function Plantilla() {
  const { usuario, cerrarSesion } = useSesion()
  const navegar = useNavigate()
  const [saliendo, setSaliendo] = useState(false)
  const { pathname } = useLocation()
  // FE-224: en celular el menú se abre con un botón; se cierra al cambiar de pantalla.
  // Se guarda en qué ruta se abrió: al cambiar de pantalla queda cerrado sin un efecto extra.
  const [abiertoEn, setAbiertoEn] = useState<string | null>(null)
  const menuAbierto = abiertoEn === pathname
  const idMenu = useId()
  const refMenu = useRef<HTMLUListElement>(null)
  const estiloMenu = useDesplazamientoHorizontal(refMenu, pathname)
  if (!usuario) return null

  const secciones = SECCIONES.filter((s) => s.roles.includes(usuario.rol))
  const actual = secciones.find((s) => pathname === s.ruta || pathname.startsWith(`${s.ruta}/`))

  // FE-25: limpia localmente al salir. Las rutas protegidas también bloquean el historial previo.
  const salir = () => {
    setSaliendo(true)
    void cerrarSesion()
    navegar('/login', { replace: true })
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-verde-oscuro"
      >
        Saltar al contenido
      </a>

      <header className="border-b-4 border-naranja bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <NavLink
            to="/inicio"
            className="flex items-center gap-3 rounded-full focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-naranja"
          >
            <Logo className="size-11 shrink-0" />
            <span className="hidden font-semibold text-verde-oscuro sm:inline">Fundación Encuentro</span>
          </NavLink>

          <div className="flex items-center gap-3 sm:gap-4">
            <p className="text-right text-sm leading-tight">
              <span className="block font-semibold text-texto">{usuario.nombreCompleto}</span>
              <span className="text-suave">{nombreRol(usuario.rol)}</span>
            </p>
            <button
              type="button"
              onClick={salir}
              disabled={saliendo}
              data-recorrido="cerrar-sesion"
              className="inline-flex items-center gap-1.5 rounded-full border border-verde px-3.5 py-2 text-sm font-semibold whitespace-nowrap text-verde hover:bg-verde hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-naranja"
            >
              <Icono nombre="salir" className="size-4" />
              {saliendo ? 'Cerrando…' : 'Cerrar sesión'}
            </button>
          </div>
        </div>

        {secciones.length > 1 && (
          <nav aria-label="Secciones" data-recorrido="menu" className="mx-auto max-w-6xl px-4 sm:px-8">
            <button
              type="button"
              onClick={() => setAbiertoEn(menuAbierto ? null : pathname)}
              aria-expanded={menuAbierto}
              aria-controls={idMenu}
              className="flex w-full items-center justify-between gap-3 border-t border-linea py-3 text-sm font-semibold text-verde-oscuro focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-naranja sm:hidden"
            >
              <span className="flex min-w-0 items-center gap-2">
                <Icono nombre={menuAbierto ? 'cerrar' : 'menu'} className="size-5 shrink-0 text-verde" />
                Menú
                {actual && <span className="truncate font-normal text-suave">· {actual.nombre}</span>}
              </span>
              <span className="shrink-0 text-suave">{secciones.length} secciones</span>
            </button>
            <ul
              id={idMenu}
              ref={refMenu}
              style={estiloMenu}
              className={`${menuAbierto ? 'flex' : 'hidden'} flex-col gap-1 pb-3 sm:flex sm:flex-row sm:overflow-x-auto sm:pb-0`}
            >
              {secciones.map((s) => (
                <li key={s.ruta}>
                  <NavLink
                    to={s.ruta}
                    className={({ isActive }) =>
                      `group flex items-center gap-2 rounded-lg border-l-[3px] px-3 py-3 text-sm font-semibold whitespace-nowrap transition-colors hover:bg-crema focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-naranja motion-reduce:transition-none sm:rounded-none sm:rounded-t-lg sm:border-b-[3px] sm:border-l-0 sm:py-2.5 ${
                        isActive
                          ? 'border-verde bg-crema text-verde-oscuro sm:bg-transparent'
                          : 'border-transparent text-suave hover:border-linea hover:text-verde-oscuro'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icono
                          nombre={s.icono}
                          className={`size-4 transition-transform group-hover:-translate-y-0.5 motion-reduce:transition-none ${
                            isActive ? 'text-verde' : 'text-suave group-hover:text-verde'
                          }`}
                        />
                        {s.nombre}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      <main id="contenido" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8 sm:py-10">
        <Outlet />
      </main>

      <PieContacto />
      <BotonAyuda />
    </div>
  )
}
