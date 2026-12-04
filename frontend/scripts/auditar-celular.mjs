/**
 * FE-224 · Recorre las pantallas privadas en celular (360 y 390 px) con la API simulada y mide:
 * desplazamiento horizontal de la página, elementos fuera de la pantalla (que no estén dentro de
 * un contenedor con scroll propio) y errores de JavaScript. Guarda una captura por pantalla.
 *
 * Uso: con `npm run dev:simulado` corriendo en otra terminal,
 *   node scripts/auditar-celular.mjs            (360 y 390)
 *   node scripts/auditar-celular.mjs 360        (un solo ancho)
 * Necesita Playwright, que no es dependencia del proyecto:
 *   npm install --no-save playwright && npx playwright install chromium
 * Variables: FE_URL (por defecto http://localhost:5173), FE_CHROME (ruta a Chrome, opcional).
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
const B = process.env.FE_URL ?? 'http://localhost:5173',
  C = '10000000-0000-4000-8000-000000000001',
  S1 = '30000000-0000-4000-8000-000000000001'
const RUTAS = {
  direccion: [
    '/inicio',
    '/carpetas',
    '/carpetas/nueva',
    `/carpetas/${C}`,
    `/carpetas/${C}/familia`,
    `/carpetas/${C}/genograma`,
    `/carpetas/${C}/historial`,
    `/carpetas/${C}/constancia`,
    `/carpetas/${C}/diagnostico`,
    `/carpetas/${C}/sesiones`,
    `/carpetas/${C}/sesiones/nueva`,
    `/carpetas/${C}/sesiones/${S1}`,
    `/carpetas/${C}/pagos`,
    `/carpetas/${C}/investigacion`,
    '/importaciones',
    '/investigacion',
    '/indicadores',
    '/gastos',
    '/usuarios',
    '/difusion',
    '/difusion/nueva',
    '/difusion/50000000-0000-4000-8000-000000000001',
    '/articulos',
    '/articulos/nuevo',
    '/articulos/80000000-0000-4000-8000-000000000001',
  ],
  sofia: ['/inicio', '/carpetas', `/carpetas/${C}`, `/carpetas/${C}/informes`, `/carpetas/${C}/diagnostico`],
  apoyo: ['/inicio', '/difusion'],
}
const CORREO = {
  direccion: 'direccion@fundacion.test',
  sofia: 'terapeuta1@fundacion.test',
  apoyo: 'apoyo@fundacion.test',
}
const anchos = process.argv.slice(2).map(Number).filter(Boolean)
const browser = await chromium.launch(process.env.FE_CHROME ? { executablePath: process.env.FE_CHROME } : {})
fs.mkdirSync('auditoria-celular', { recursive: true })
const resultado = []
for (const ancho of anchos.length ? anchos : [360, 390]) {
  for (const [rol, rutas] of Object.entries(RUTAS)) {
    const ctx = await browser.newContext({
      viewport: { width: ancho, height: 780 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      locale: 'es-BO',
      timezoneId: 'America/La_Paz',
    })
    const p = await ctx.newPage()
    const errores = []
    p.on('pageerror', (e) => errores.push(e.message))
    await p.goto(B + '/login')
    await p.getByLabel('Correo electrónico').fill(CORREO[rol])
    await p.getByLabel('Contraseña', { exact: true }).fill('Encuentro2026')
    await p.getByRole('button', { name: 'Iniciar sesión' }).click()
    await p.waitForURL(/inicio/)
    for (const ruta of rutas) {
      await p.goto(B + ruta)
      await p.waitForLoadState('networkidle')
      await p.waitForTimeout(500)
      const datos = await p.evaluate(() => {
        const vw = window.innerWidth
        const doc = document.documentElement.scrollWidth - vw
        const enScroll = (el) => {
          for (let a = el.parentElement; a; a = a.parentElement) {
            const o = getComputedStyle(a).overflowX
            if (o === 'auto' || o === 'scroll' || o === 'hidden' || o === 'clip')
              return a !== document.body && a !== document.documentElement
          }
          return false
        }
        const fuera = []
        for (const el of document.querySelectorAll('body *')) {
          const r = el.getBoundingClientRect()
          if (!r.width || !r.height) continue
          if ((r.right > vw + 1 || r.left < -1) && !enScroll(el) && getComputedStyle(el).position !== 'fixed') {
            const sr = el.closest('.sr-only')
            if (sr) continue
            fuera.push(
              `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''} [${Math.round(r.left)}→${Math.round(r.right)}] ${(el.getAttribute('class') || '').slice(0, 70)} «${(el.textContent || '').trim().slice(0, 40)}»`,
            )
          }
        }
        // controles demasiado pequeños para tocar (< 24px)
        const chicos = [...document.querySelectorAll('button, a, input, select, [role=button]')].filter((el) => {
          const r = el.getBoundingClientRect()
          return (
            r.width &&
            r.height &&
            (r.height < 24 || r.width < 24) &&
            !el.closest('.sr-only') &&
            getComputedStyle(el).position !== 'absolute'
          )
        }).length
        return { doc, fuera: fuera.slice(0, 8), nfuera: fuera.length, chicos }
      })
      const nombre = `${ancho}-${rol}-${ruta.replace(/\//g, '_').replace(/[0-9a-f-]{36}/g, 'ID')}`
      await p.screenshot({ path: `auditoria-celular/${nombre}.png`, fullPage: true })
      resultado.push({ ancho, rol, ruta, ...datos, errores: errores.splice(0) })
      console.log(
        `${ancho} ${rol.padEnd(9)} ${ruta.padEnd(60)} doc+${datos.doc} fuera:${datos.nfuera} chicos:${datos.chicos}`,
      )
    }
    await ctx.close()
  }
}
fs.writeFileSync('auditoria-celular/resultado.json', JSON.stringify(resultado, null, 1))
await browser.close()
