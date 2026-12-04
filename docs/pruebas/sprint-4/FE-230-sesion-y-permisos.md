# FE-230 · Navegación y mensajes de sesión y permisos

- **Historia:** FE-211, reforzar el acceso y corregir fallos de seguridad.
- **Responsable:** Jorge Calizaya (frontend).
- **Base:** `main` en `07a37b4`, rama `feature/FE-224-FE-230-front`.
- **Fecha:** 2026-12-04 (America/La_Paz). Datos ficticios, API simulada en las pruebas de interfaz.
- **Resultado:** 3 correcciones y 6 pruebas nuevas. La suite completa del frontend pasa: 367/367 en 44 archivos. Tipos, lint y build sin errores.

## 1. Qué se revisó

Se recorrió cada caso que pide FE-230 contra el contrato (`docs/api/contrato-frontend-backend.md`, «Reglas generales» y `POST /api/auth/logout`).

| Caso | Comportamiento esperado | Estado antes de FE-230 | Evidencia |
|---|---|---|---|
| Ruta privada sin sesión | Va al login y recuerda a dónde iba | Correcto | `Sesion.test.tsx` |
| Rol sin permiso (ruta) | Aviso «Esta sección no está disponible para tu cuenta», sin cerrar la sesión | Correcto. Los roles de `App.tsx` coinciden con los `@Roles` de cada controlador | `Plantilla.test.tsx` |
| Token vencido (401) | Una sola renovación; si falla, cierra y avisa «Tu sesión terminó» | Correcto | `Sesion.test.tsx` |
| Logout con 204 | Borra token, refresh y datos en pantalla | Correcto | `Plantilla.test.tsx` |
| Logout con 400–504 | Cierra en el dispositivo y dice que **no** se pudo confirmar la revocación (sin éxito falso) | Correcto | `Sesion.test.tsx` (7 códigos) |
| Atrás y recargar tras salir | No reabren pantallas clínicas | Correcto | `Sesion.test.tsx` |
| Datos guardados en el navegador | Solo el refresh token, en `sessionStorage` de la pestaña | Correcto: no hay datos clínicos en `localStorage` ni `sessionStorage` | revisión del código |
| **Cuenta desactivada con la sesión abierta** | Cerrar la sesión y explicarlo | **Faltaba**: cada pantalla decía «no tiene permiso» y la sesión seguía abierta | Corrección 1 |
| **403 en una pantalla** | Explicar el permiso sin ofrecer algo que no sirve | **Faltaba**: se ofrecía «Reintentar», que nunca funciona ante un 403 | Corrección 2 |
| **Volver tras un cierre involuntario** | Solo la misma persona vuelve a la pantalla donde estaba | **Faltaba**: otra persona que entraba en la misma computadora caía en la carpeta abierta por la anterior | Corrección 3 |

## 2. Correcciones

1. **Cuenta desactivada.** Si el backend responde 403 con `Tu usuario no tiene acceso al sistema` (perfil inactivo, `AuthGuard` → `cargarPerfil`), el cliente cierra la sesión local sin intentar renovar. El login muestra «Tu cuenta ya no tiene acceso al sistema y cerramos la sesión…». Archivos: `api/cliente.ts` (`MENSAJE_CUENTA_SIN_ACCESO`) y `features/auth/ProveedorSesion.tsx`. La regla queda anotada en el contrato.
2. **403 sin «Reintentar».** `ErrorDeCarga` muestra el mensaje de permiso con un enlace «Volver al inicio». Los errores de red y de servidor siguen ofreciendo «Reintentar». Archivo: `componentes/ErrorDeCarga.tsx`.
3. **Destino después del login.** `ProveedorSesion` recuerda quién tenía la sesión. Tras un cierre que la persona no pidió (sesión vencida, inactividad o cuenta desactivada), solo esa misma persona vuelve a la pantalla anterior; cualquier otra empieza en `/inicio`. Tras «Cerrar sesión», nadie vuelve a la pantalla anterior. Además, solo se acepta como destino una ruta interna de la aplicación. Archivos: `features/auth/ProveedorSesion.tsx`, `sesion.ts` (`destinoTrasLogin`) y `PaginaLogin.tsx`.

## 3. Pruebas nuevas (`features/auth/SesionPermisos.test.tsx`)

| # | Prueba | Resultado |
|---|---|---|
| 1 | Cuenta desactivada con la sesión abierta: vuelve al login con el aviso, borra el refresh token y no intenta renovar | ✅ |
| 2 | Un 403 de permiso no cierra la sesión, muestra «Volver al inicio» y no «Reintentar» | ✅ |
| 3 | Un error de red sí ofrece «Reintentar» y la pantalla se recupera | ✅ |
| 4 | Tras una sesión vencida, otra persona entra al inicio y no a la carpeta abierta | ✅ |
| 5 | Tras una sesión vencida, la misma persona vuelve a la carpeta donde estaba | ✅ |
| 6 | Tras «Cerrar sesión», quien entra después empieza en el inicio | ✅ |

## 4. Cómo repetir

```bash
cd frontend
npx vitest run src/features/auth src/componentes
npx vitest run        # suite completa
npm run lint && npx tsc -b && npm run build
```

## 5. Límites

- Las pruebas usan la API simulada, que sigue el contrato. No se probó contra Supabase real en este registro (el logout con Supabase real ya está cubierto por FE-193 y FE-200).
- La regla 1 depende del texto exacto del 403 del backend. Si cambia, hay que actualizar la constante en el mismo PR (anotado en el contrato).
