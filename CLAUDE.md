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

| Carpeta | Contenido |
|---|---|
| `app/(app)/` | Pantallas: Panel, Planificación, Órdenes, Inventario, Terminados y Recursos |
| `app/design-system/` | Muestrario |
| `app/not-found.tsx`, `app/**/error.tsx`, `app/global-error.tsx` | 404 y errores |
| `components/ui/` | Piezas base, sin lógica del negocio |
| `components/production/` | Tareas del taller (órdenes, material, recursos) |
| `components/brand/` | Logo y texturas |

## Reglas

- Todo lo que se puede crear se puede editar y eliminar; eliminar pide confirmación.
- Cada componente hace una sola cosa; las variantes se añaden sin cambiar a quien lo usa.
- Usa tokens de color, no hexadecimales.
- Esquinas rectas en todo y un solo tema claro.
- Toda vista define: cargando, vacío, error y con datos.
- Accesibilidad WCAG 2.1 AA: teclado y ningún estado solo por color.
- Máximo 3 pasos por tarea y una acción principal por pantalla.
- Interfaz en español, de *tú*. Fechas `dd/mm/aaaa`; cantidades con unidad.
- Los datos de `components/production/data.ts` son de ejemplo. El estado compartido vive en `components/production/store.tsx`; las pantallas no guardan datos por su cuenta.
- `cacheComponents` conserva las pantallas al navegar: un formulario de un solo uso se reinicia con `useRouter().bfcacheId`.

## Diseño

@docs/design-system.md
