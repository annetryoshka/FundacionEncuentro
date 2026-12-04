/**
 * Piezas de interfaz reutilizables con la identidad de Fundación Encuentro.
 * Mantienen igual la accesibilidad en todas las pantallas: etiqueta, error asociado, foco visible.
 */
import { claseBoton, claseCampo, type VarianteBoton } from './estilos'
import { Icono, type NombreIcono } from './iconos'
import { Link } from 'react-router'
import {
  forwardRef,
  useId,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'

// ---- Botones ---------------------------------------------------------------

interface PropsBoton extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBoton
  cargando?: boolean
  textoCargando?: string
  /** Ícono a la izquierda del texto. Mientras carga, lo reemplaza el indicador. */
  icono?: NombreIcono
  /** React 19: `ref` llega como prop y se pasa al <button> (p. ej. para devolver el foco). */
  ref?: Ref<HTMLButtonElement>
}

export function Boton({
  variante = 'primario',
  cargando = false,
  textoCargando,
  icono,
  className = '',
  children,
  disabled,
  ...resto
}: PropsBoton) {
  return (
    <button
      type="button"
      {...resto}
      disabled={disabled || cargando}
      aria-busy={cargando || undefined}
      className={`${claseBoton(variante)} ${className}`}
    >
      {cargando ? <Indicador /> : icono && <Icono nombre={icono} className="size-[1.125rem]" />}
      {cargando && textoCargando ? textoCargando : children}
    </button>
  )
}

/** Enlace «Volver a …» al principio de una pantalla. */
export function EnlaceVolver({ a, children, className = '' }: { a: string; children: ReactNode; className?: string }) {
  return (
    <Link
      to={a}
      className={`${className} inline-flex items-center gap-1.5 rounded-full text-sm font-semibold text-naranja-texto underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-naranja`}
    >
      <Icono nombre="atras" className="size-4" />
      {children}
    </Link>
  )
}

export function Indicador({ className = 'size-4' }: { className?: string }) {
  return (
    <svg
      className={`${className} animate-spin motion-reduce:hidden`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

/**
 * Acceso a otra pantalla en forma de tarjeta: ícono, título, descripción y flecha.
 * `apilado`: en pantallas anchas queda compacto y centrado (ícono sobre el título, sin descripción
 * ni flecha), para poner varios en una fila.
 */
export function EnlaceAcceso({
  a,
  icono,
  titulo,
  descripcion,
  apilado = false,
}: {
  a: string
  icono: NombreIcono
  titulo: string
  descripcion: string
  apilado?: boolean
}) {
  return (
    <Link
      to={a}
      className={`group flex h-full items-center gap-4 rounded-2xl border border-linea bg-white px-4 py-3.5 transition-colors hover:border-verde hover:bg-crema focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-naranja ${apilado ? 'relative lg:flex-col lg:justify-center lg:gap-1.5 lg:px-3 lg:py-3 lg:text-center' : ''}`}
    >
      <Icono nombre={icono} className={`size-6 text-verde ${apilado ? 'lg:size-5' : ''}`} />
      <span className={`min-w-0 flex-1 ${apilado ? 'lg:flex-none' : ''}`}>
        <span className="block font-semibold text-verde-oscuro">{titulo}</span>
        <span className={`mt-0.5 block text-sm text-suave ${apilado ? 'lg:sr-only' : ''}`}>{descripcion}</span>
      </span>
      {apilado && (
        // Solo visual: la descripción ya está arriba para lectores de pantalla.
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-full left-1/2 z-10 mt-2 hidden w-max max-w-56 -translate-x-1/2 translate-y-1 rounded-xl bg-verde-oscuro px-3 py-2 text-sm text-white opacity-0 shadow-lg transition duration-200 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 motion-reduce:translate-y-0 motion-reduce:transition-none lg:block"
        >
          {descripcion}
        </span>
      )}
      <Icono
        nombre="siguiente"
        className={`size-4 text-suave transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none ${apilado ? 'lg:hidden' : ''}`}
      />
    </Link>
  )
}

// ---- Campos ----------------------------------------------------------------

interface PropsCampo extends InputHTMLAttributes<HTMLInputElement> {
  etiqueta: string
  error?: string
  ayuda?: ReactNode
  /** Elemento a la derecha dentro del campo (p. ej. botón Mostrar). */
  accesorio?: ReactNode
}

export const CampoTexto = forwardRef<HTMLInputElement, PropsCampo>(function CampoTexto(
  { etiqueta, error, ayuda, accesorio, id, className = '', ...resto },
  ref,
) {
  const idGenerado = useId()
  const idCampo = id ?? idGenerado
  const idAyuda = `${idCampo}-ayuda`
  const idError = `${idCampo}-error`
  const describe = [ayuda && idAyuda, error && idError].filter(Boolean).join(' ') || undefined

  return (
    <div className={className}>
      <label htmlFor={idCampo} className="block text-sm font-semibold text-texto">
        {etiqueta}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={idCampo}
          aria-invalid={error ? true : undefined}
          aria-describedby={describe}
          className={`${claseCampo(Boolean(error))} ${accesorio ? 'pr-24' : ''}`}
          {...resto}
        />
        {accesorio}
      </div>
      {ayuda && !error && (
        <p id={idAyuda} className="mt-1.5 text-sm text-suave">
          {ayuda}
        </p>
      )}
      {error && (
        <p id={idError} className="mt-1.5 text-sm text-error">
          {error}
        </p>
      )}
    </div>
  )
})

interface PropsAreaTexto extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  etiqueta: string
  error?: string
  ayuda?: ReactNode
}

/** Texto largo (evolución, diagnóstico). Misma accesibilidad que CampoTexto. */
export const AreaTexto = forwardRef<HTMLTextAreaElement, PropsAreaTexto>(function AreaTexto(
  { etiqueta, error, ayuda, id, className = '', rows = 5, ...resto },
  ref,
) {
  const idGenerado = useId()
  const idCampo = id ?? idGenerado
  const describe = [ayuda && !error && `${idCampo}-ayuda`, error && `${idCampo}-error`].filter(Boolean).join(' ')

  return (
    <div className={className}>
      <label htmlFor={idCampo} className="block text-sm font-semibold text-texto">
        {etiqueta}
      </label>
      <textarea
        ref={ref}
        id={idCampo}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={describe || undefined}
        className={`${claseCampo(Boolean(error))} resize-y leading-relaxed`}
        {...resto}
      />
      {ayuda && !error && (
        <p id={`${idCampo}-ayuda`} className="mt-1.5 text-sm text-suave">
          {ayuda}
        </p>
      )}
      {error && (
        <p id={`${idCampo}-error`} className="mt-1.5 text-sm text-error">
          {error}
        </p>
      )}
    </div>
  )
})

interface PropsSeleccion extends SelectHTMLAttributes<HTMLSelectElement> {
  etiqueta: string
  error?: string
  ayuda?: ReactNode
}

/** Lista desplegable con etiqueta, ayuda y error asociados (Sprint 3: parentesco, convivencia, estado…). */
export const CampoSeleccion = forwardRef<HTMLSelectElement, PropsSeleccion>(function CampoSeleccion(
  { etiqueta, error, ayuda, id, className = '', children, ...resto },
  ref,
) {
  const idGenerado = useId()
  const idCampo = id ?? idGenerado
  const describe = [ayuda && !error && `${idCampo}-ayuda`, error && `${idCampo}-error`].filter(Boolean).join(' ')
  return (
    <div className={className}>
      <label htmlFor={idCampo} className="block text-sm font-semibold text-texto">
        {etiqueta}
      </label>
      <select
        ref={ref}
        id={idCampo}
        aria-invalid={error ? true : undefined}
        aria-describedby={describe || undefined}
        className={claseCampo(Boolean(error))}
        {...resto}
      >
        {children}
      </select>
      {ayuda && !error && (
        <p id={`${idCampo}-ayuda`} className="mt-1.5 text-sm text-suave">
          {ayuda}
        </p>
      )}
      {error && (
        <p id={`${idCampo}-error`} className="mt-1.5 text-sm text-error">
          {error}
        </p>
      )}
    </div>
  )
})

interface Opcion<T extends string> {
  valor: T
  nombre: string
  descripcion?: string
}

interface PropsOpciones<T extends string> {
  leyenda: string
  nombre: string
  opciones: Opcion<T>[]
  valor: T | ''
  alCambiar: (valor: T) => void
  error?: string
}

/** Grupo de opciones (radio) en forma de tarjetas: más claro que un select para 2-3 opciones. */
export function GrupoOpciones<T extends string>({
  leyenda,
  nombre,
  opciones,
  valor,
  alCambiar,
  error,
}: PropsOpciones<T>) {
  const id = useId()
  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined} aria-invalid={error ? true : undefined}>
      <legend className="text-sm font-semibold text-texto">{leyenda}</legend>
      <div className="mt-1.5 grid gap-2">
        {opciones.map((opcion) => {
          const elegida = valor === opcion.valor
          return (
            <label
              key={opcion.valor}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-verde/30 ${
                elegida ? 'border-verde bg-verde/5' : error ? 'border-error' : 'border-linea hover:border-suave'
              }`}
            >
              <input
                type="radio"
                name={nombre}
                value={opcion.valor}
                checked={elegida}
                onChange={() => alCambiar(opcion.valor)}
                className="mt-1 size-4 accent-verde"
              />
              <span>
                <span className="block font-medium text-texto">{opcion.nombre}</span>
                {opcion.descripcion && <span className="block text-sm text-suave">{opcion.descripcion}</span>}
              </span>
            </label>
          )
        })}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-error">
          {error}
        </p>
      )}
    </fieldset>
  )
}

// ---- Avisos y etiquetas ----------------------------------------------------

type TipoAviso = 'error' | 'exito' | 'info'

const ESTILO_AVISO: Record<TipoAviso, string> = {
  error: 'border-error bg-error-fondo text-error',
  exito: 'border-verde bg-verde/8 text-verde-oscuro',
  info: 'border-naranja bg-naranja/8 text-texto',
}

export const Aviso = forwardRef<HTMLDivElement, { tipo: TipoAviso; children: ReactNode; className?: string }>(
  function Aviso({ tipo, children, className = '' }, ref) {
    return (
      <div
        ref={ref}
        role={tipo === 'error' ? 'alert' : 'status'}
        tabIndex={-1}
        className={`rounded-xl border-l-4 px-4 py-3 text-sm focus:outline-none ${ESTILO_AVISO[tipo]} ${className}`}
      >
        {children}
      </div>
    )
  },
)

type ColorInsignia = 'verde' | 'naranja' | 'gris'

const ESTILO_INSIGNIA: Record<ColorInsignia, string> = {
  verde: 'bg-verde/10 text-verde-oscuro',
  naranja: 'bg-naranja/12 text-naranja-texto',
  gris: 'bg-linea/60 text-suave',
}

export function Insignia({ color = 'gris', children }: { color?: ColorInsignia; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${ESTILO_INSIGNIA[color]}`}
    >
      {children}
    </span>
  )
}

/** Admite atributos extra, p. ej. data-recorrido para el recorrido guiado. */
export function Tarjeta({ children, className = '', ...resto }: HTMLAttributes<HTMLElement>) {
  return (
    <section {...resto} className={`rounded-3xl border border-linea bg-white p-5 sm:p-7 ${className}`}>
      {children}
    </section>
  )
}

export function EncabezadoPagina({
  titulo,
  descripcion,
  accion,
}: {
  titulo: string
  descripcion?: ReactNode
  accion?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold text-verde-oscuro sm:text-3xl">{titulo}</h1>
        {descripcion && <p className="mt-1.5 max-w-prose text-suave">{descripcion}</p>}
      </div>
      {accion}
    </div>
  )
}

/** Estado de carga de una sección. */
export function Cargando({ texto = 'Cargando…' }: { texto?: string }) {
  return (
    <p role="status" className="flex items-center gap-2.5 py-8 text-suave">
      <Indicador className="size-5 text-verde" />
      {texto}
    </p>
  )
}
