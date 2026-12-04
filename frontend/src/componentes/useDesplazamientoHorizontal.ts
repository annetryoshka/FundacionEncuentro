import { useEffect, useState, type CSSProperties, type RefObject } from 'react'

/**
 * FE-224 · Para barras que se desplazan de lado en pantallas angostas (menú, apartados de la carpeta).
 * Difumina el borde donde hay más opciones escondidas, para que se note que se puede deslizar,
 * y centra la opción activa (`aria-current="page"`) al abrir la pantalla.
 * `clave` cambia cuando cambia la opción activa (por ejemplo, la ruta).
 */
export function useDesplazamientoHorizontal(ref: RefObject<HTMLElement | null>, clave: unknown): CSSProperties {
  const [bordes, setBordes] = useState({ izquierda: false, derecha: false })

  useEffect(() => {
    const barra = ref.current
    if (!barra) return
    const activa = barra.querySelector<HTMLElement>('[aria-current="page"]')
    if (activa && barra.scrollWidth > barra.clientWidth) {
      barra.scrollLeft = activa.offsetLeft - (barra.clientWidth - activa.offsetWidth) / 2
    }
    const medir = () =>
      setBordes({
        izquierda: barra.scrollLeft > 1,
        derecha: barra.scrollLeft + barra.clientWidth < barra.scrollWidth - 1,
      })
    medir()
    barra.addEventListener('scroll', medir, { passive: true })
    const observador = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(medir)
    observador?.observe(barra)
    return () => {
      barra.removeEventListener('scroll', medir)
      observador?.disconnect()
    }
  }, [ref, clave])

  if (!bordes.izquierda && !bordes.derecha) return {}
  const mascara = `linear-gradient(to right, ${bordes.izquierda ? 'transparent, black 2.5rem' : 'black'}, ${
    bordes.derecha ? 'black calc(100% - 2.5rem), transparent' : 'black'
  })`
  return { maskImage: mascara, WebkitMaskImage: mascara }
}
