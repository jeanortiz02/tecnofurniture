# Design system — TecnoFurniture

App de gestión de producción para **Carpintería Los Pinos**. Muestrario en vivo: `/design-system`.

**Carácter:** elegante, cálido y sereno, como un taller de piezas hechas a mano. Lo premium sale del espacio, la tipografía y la materia, no del adorno.

## Principios

1. **Lo esencial.** Una acción principal por pantalla y poco texto.
2. **Pasos cortos.** Máximo 3 pasos por tarea.
3. **Respirar.** Mucho espacio entre bloques; las tarjetas agrupan.
4. **Materia con gradientes.** La profundidad sale de gradientes y sombras, nunca de franjas o barras de color en los bordes ni junto a los títulos.
5. **Que se note el clic.** Todo lo pulsable enseña la mano y reacciona al pasar el ratón.
6. **Accesible.** WCAG 2.1 AA, teclado y ningún estado solo por color.

## Logo

Isotipo «ensamble» (dos piezas rectas que encajan, como una unión de carpintería) más logotipo geométrico trazado. Archivos en `public/brand/`: `logo.svg` (fondos claros), `logo-claro.svg` (fondos oscuros), `isotipo.svg`, `app-icon.svg`. En React: `<Logo />`. Dejar alrededor un margen igual a media altura del isotipo; no deformar ni recolorear fuera de la paleta.

## Color

Los valores están en `src/app/globals.css`. Los componentes usan tokens, no hexadecimales.

| Nombre | Token | Valor | Uso |
|---|---|---|---|
| Espresso | `primary` | `#2b1a10` | Acción principal |
| Tinta | `ink` | `#1e120b` | Fondos oscuros |
| Nogal | `accent` | `#854722` | Enlaces, iconos, foco |
| Caramelo | `caramel` | `#d09558` | Realce **solo sobre fondo oscuro** |
| Crema | `bg` | `#f6f2ec` | Fondo |
| Marfil | `surface` | `#fffdfa` | Tarjetas |
| Lino | `surface-muted` | `#ede6dc` | Fondos secundarios |

Estados: `neutral` pendiente, `info` en proceso, `success` terminada, `warning` stock bajo, `danger` retrasada o agotado.

Tema claro único, con zonas oscuras espresso. No hay modo oscuro.

## Gradientes, texturas e imágenes

| Recurso | Cómo | Dónde |
|---|---|---|
| Espresso | `bg-espresso` | Banda de título, cabecera de calendario, detalle de orden y tablas, indicador destacado |
| Nogal | `bg-walnut` | Sección activa del menú, cabeceras de asignaciones y proveedores, barras de stock |
| Arena | `bg-sand` | Tarjetas, listas, tablas, agenda y ventanas emergentes |
| Menú | `bg-sidebar` | Barra lateral: blanco que baja hacia arena |
| Lino | `bg-linen` | Fondos suaves |
| Veta | `texture-grain` | Estados vacíos |
| Anillos | `<WoodRings />` | Acceso, errores y muestrario |

`bg-sand` va sobre `bg-surface`. La textura, nunca detrás de datos.

Fotografía (pendiente de elegir): luz lateral cálida, madera en primer plano, manos trabajando, fondos neutros. Sirve para acceso, estados vacíos y fichas de producto. Nunca detrás de texto sin un velo oscuro.

### Vidrio

`glass` (claro, 84 %) y `glass-dark` (espresso, 72 %), con desenfoque de 20 px y filo de luz. Solo sobre un fondo con material (anillos, nogal, espresso): portada, navegación, flujos y cierre. Nunca vidrio sobre vidrio. Los datos van en tarjetas sólidas.

## Tipografía

| Familia | Uso |
|---|---|
| Jost (`font-display`) | Títulos y cifras |
| Manrope (`font-sans`) | Interfaz y texto |
| Geist Mono (`font-mono`) | Códigos: `OP-0142` |

Escala: 48 portada · 30 sección · 24 pantalla · 14 interfaz · 12 ayuda.

## Forma y movimiento

- **Esquinas rectas en todo** (botones, campos, tarjetas, insignias, icono de la app). No se usan radios. Las únicas curvas son las de las letras del logo y las de algunos iconos.
- Sombras cálidas: `shadow-soft` en reposo, `shadow-lift` al pasar el cursor.
- Curva `ease-calm`. Hover 300 ms, elevación 500 ms, entrada `animate-rise` 600 ms.
- Con «reducir movimiento» activado, todo se desactiva.

## Iconografía

Juego propio en `src/shared/icons.tsx`: retícula 24, trazo 1.5, extremos redondeados, sin relleno. Un icono nuevo sigue las mismas reglas. Sin texto visible, el botón lleva `aria-label`.

## Patrones de pantalla

| Patrón | Cómo |
|---|---|
| Menú | Blanco, en tres bloques con margen: Taller, Almacén y Gestión. Abajo, «Mostrar solo iconos» y «Cerrar sesión» (con texto si está abierto), y bajo un divisor el nombre y rol sin caja con el candado de «Cambiar contraseña» al lado. En el teléfono, barra inferior deslizable. En escritorio se puede dejar abierto o en «Solo iconos»: se despliega encima del contenido al pasar el ratón o enfocar con el teclado, y se cierra al salir o con Escape |
| Título | `<PageHeader>`: banda espresso con el botón principal en claro |
| Indicadores | `<StatCard href>`: toda la tarjeta abre la lista que resume, con una flecha |
| Tablas | Encabezado espresso, cantidades a la derecha, quién tiene cada orden y con qué máquina, la fila entera abre el detalle |
| Estado en la fila | Desplegable del color del estado. Salir de «Terminada» pide confirmación |
| Cronograma | En Planificación, debajo del calendario y la agenda, por semana o mes: una barra por orden, del día programado a la entrega, del color del estado y con su nombre escrito |
| Agenda | Cada orden programada muestra quién la tiene o «Sin asignar», y abre su detalle |
| Detalle de orden | `/ordenes/OP-0000`: la orden y su estado a lo ancho; debajo, quién la tiene y la fecha en paralelo; al final, los comentarios |
| Acciones de lista | Lápiz y papelera; eliminar siempre confirma |
| Desplegables | Flecha propia centrada, definida una sola vez en `globals.css` |
| Guardado | Aviso «Guardando…» o «Actualizando…» arriba |

## Componentes

| Archivo | Para qué |
|---|---|
| `shared/ui/button.tsx` | Acciones: `primary`, `secondary`, `ghost`, `light`, `danger` |
| `shared/ui/card.tsx` | Agrupar contenido sobre gradiente arena |
| `shared/ui/stat-card.tsx` | Indicadores; máximo uno destacado; pueden ser enlace |
| `shared/ui/status-badge.tsx` | Estados con texto |
| `shared/ui/stock-meter.tsx` | Nivel de materiales |
| `shared/ui/field.tsx` | Texto, fecha, cantidad con unidad y selector, con etiqueta y error |
| `shared/ui/stepper.tsx` | Progreso de un flujo: en columna sobre espresso |
| `shared/ui/states.tsx` | Cargando, vacío y error |
| `shared/ui/dialog.tsx` | Confirmar acciones delicadas |
| `shared/ui/form-dialog.tsx` | Editar en una ventana |
| `shared/ui/row-actions.tsx` | Editar y eliminar un elemento |
| `shared/ui/toast.tsx` | Aviso breve tras guardar |
| `shared/layout/app-shell.tsx` | Menú y cuenta |
| `shared/layout/page-header.tsx` | Banda de título |
| `shared/layout/error-screen.tsx` | 404 y errores a pantalla completa |

### Funcionalidades (`src/features/*/components/`)

| Carpeta | Contiene |
|---|---|
| `dashboard` | Panel con indicadores, stock bajo y órdenes por persona (cuántas tiene cada una y sus números, con enlace) |
| `planning` | Calendario y agenda |
| `orders` | Tabla, estado en la fila, pantalla de detalle con la asignación y asistente de 3 pasos |
| `inventory` | Materiales: crear, editar y registrar entradas |
| `finished` | Productos terminados |
| `resources` | Personal, máquinas y asignaciones |
| `suppliers` | Proveedores |
| `reports` | Generar, ver, imprimir y descargar |
| `users` | Cuentas y roles |
| `audit` | Bitácora |
| `auth` | Acceso y cambio de contraseña |

Cada componente hace una sola cosa y las variantes se añaden sin cambiar quien lo usa.

## Experiencia de usuario

Toda vista define: cargando, vacío (con la acción para empezar), error (con reintento) y con datos.

### Historias de usuario

| # | Como… | quiero… | para… | Pasos | Listo cuando |
|---|---|---|---|---|---|
| 1 | Supervisor | programar una orden en una fecha | cumplir entregas | Elegir orden → fecha → confirmar | Aparece en el calendario |
| 2 | Supervisor | crear una orden | iniciar la producción | Producto → cantidad y fecha → confirmar | Queda «Pendiente» |
| 3 | Operario | actualizar el estado de una orden | que todos vean el avance | Abrir orden → nuevo estado | El panel cambia |
| 4 | Encargado de almacén | registrar una entrada de material | mantener el stock real | Material → cantidad → guardar | El nivel sube y la alerta se quita |
| 5 | Encargado de almacén | ingresar un producto terminado | saber qué se puede entregar | Orden terminada → confirmar cantidad | Suma al inventario |
| 6 | Supervisor | asignar personal y máquina | evitar choques | Orden → recurso → confirmar | El recurso figura ocupado |

## Redacción

- Español, de *tú*, frases cortas.
- Botones con verbo: «Crear orden».
- Errores que dicen cómo corregir.
- Fechas `dd/mm/aaaa`; cantidades con unidad.
