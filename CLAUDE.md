@AGENTS.md

# TecnoFurniture

App de gestión y control de producción para **Carpintería Los Pinos**.

## Stack

- Next.js 16 (App Router), React 19 y TypeScript.
- Tailwind CSS 4: los estilos se escriben con sus clases. Los tokens viven en `app/globals.css`.

## Comandos

- `npm run dev`: desarrollo.
- `npm run lint` y `npx tsc --noEmit`: ejecútalos antes de dar un cambio por terminado.
- `npm run build`: compilación de producción.

## Estructura

Arquitectura por funcionalidades en `src/`; `@/` apunta a `src/`.

| Carpeta | Contenido |
|---|---|
| `src/app/` | Solo rutas, layouts, 404 y errores |
| `src/features/<nombre>/` | Lógica y componentes de cada funcionalidad: auth, orders, planning, inventory, finished, resources, suppliers, reports, users, dashboard |
| `src/features/workshop/` | Datos compartidos: estado, comandos validados, acción del servidor y store |
| `src/server/` | Base de datos y sesión (solo servidor) |
| `src/shared/` | Piezas base, marca, iconos y layout |
| `scripts/setup.ts` | Crea las tablas y el primer administrador |

## Base de datos y acceso

- Postgres en Neon y Better Auth. Las variables van en `.env.local` (ver `.env.example`).
- `npm run db:setup` crea las tablas y, si no hay supervisor, el usuario `admin` / `admin`.
- `npm run db:seed` añade datos de ejemplo sin borrar lo que haya.

## Seguridad (obligatorio)

- En cada cambio, haz un análisis de seguridad y dilo al entregar: qué se comprobó y qué riesgo queda.
- Todo cambio de datos es un comando en `features/workshop/commands.ts`, con su permiso y su validación. El servidor vuelve a comprobarlo todo.
- Los permisos viven en `features/auth/permissions.ts`. Ocultar un botón no protege nada.
- Lo que un rol no puede ver no sale del servidor (`visibleState`).
- La política de scripts vive en `src/proxy.ts` y exige un código por petición: no actives `cacheComponents` ni añadas scripts en línea.
- Todo cambio queda en `audit_log` con su antes y después; nunca guardes contraseñas allí.
- SQL siempre con parámetros. Sin `dangerouslySetInnerHTML`. Sin secretos en el código ni en git.

## Reglas

- Todo lo que se puede crear se puede editar y eliminar; eliminar pide confirmación.
- Cada componente hace una sola cosa; las variantes se añaden sin cambiar a quien lo usa.
- Usa tokens de color, no hexadecimales.
- Esquinas rectas en todo y un solo tema claro.
- Toda vista define: cargando, vacío, error y con datos.
- Accesibilidad WCAG 2.1 AA: teclado y ningún estado solo por color.
- Máximo 3 pasos por tarea y una acción principal por pantalla.
- Interfaz en español, de *tú*. Fechas `dd/mm/aaaa`; cantidades con unidad.
- Las vistas no se cachean. `store.tsx` compara el número del último cambio (bitácora) cada 10 s y al cambiar de pantalla, y muestra «Actualizando…». Todo cambio debe quedar en `audit_log`, o las demás pantallas no se enteran.
- Las pantallas no guardan datos por su cuenta: usan `useWorkshop()`. Los datos iniciales son de ejemplo.

## Diseño

@docs/design-system.md
