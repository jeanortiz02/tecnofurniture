# TecnoFurniture

App de gestión y control de producción para **Carpintería Los Pinos**: órdenes, planificación, inventario, productos terminados, personal y máquinas, proveedores y reportes.

## Requisitos

- Node.js 22.19 o superior
- Una base de datos Postgres, por ejemplo en [Neon](https://neon.tech)

## Instalación

```bash
npm install
```

```bash
cp .env.example .env.local
```

Completa `.env.local`:

| Variable | Qué es |
|---|---|
| `DATABASE_URL` | Cadena de conexión de Postgres (en Neon, la «pooled») |
| `BETTER_AUTH_SECRET` | Secreto de las sesiones: `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | Dirección pública de la app |

`.env.local` no se sube a git. No pegues sus valores en ningún otro sitio.

Crea las tablas y el primer usuario:

```bash
npm run db:setup
```

Si quieres datos de ejemplo (opcional, no borra nada):

```bash
npm run db:seed
```

Arranca la app:

```bash
npm run dev
```

## Primer acceso

Usuario `admin`, contraseña `admin`.

> **Cambia la contraseña antes de publicar la app** («Cambiar contraseña», en el menú). Es la primera que alguien probaría y da control total.

Las demás cuentas se crean en **Usuarios**; no hay registro público.

## Roles

| Rol | Puede |
|---|---|
| Supervisor | Todo, incluidos usuarios y bitácora |
| Operario | Ver el taller y cambiar el estado de las órdenes |
| Encargado de almacén | Inventario, terminados, proveedores y reportes (menos el de producción) |

## Comandos

| Comando | Para qué |
|---|---|
| `npm run dev` | Desarrollo |
| `npm run build` y `npm run start` | Producción |
| `npm run lint` y `npx tsc --noEmit` | Comprobaciones |
| `npm run db:setup` | Crea o actualiza las tablas |
| `npm run db:seed` | Carga datos de ejemplo una sola vez |

## Tecnología

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Better Auth y Postgres.

## Estructura

Arquitectura por funcionalidades; `@/` apunta a `src/`.

```text
src/
  app/        rutas, layouts y páginas de error
  features/   una carpeta por funcionalidad (auth, orders, inventory…)
    workshop/ estado compartido, comandos validados y store
  server/     base de datos y sesión (solo servidor)
  shared/     componentes base, marca e iconos
  proxy.ts    política de seguridad de contenido
scripts/      preparación y datos de ejemplo
```

El diseño está descrito en [docs/design-system.md](docs/design-system.md) (muestrario en `/design-system`) y las reglas del proyecto en [CLAUDE.md](CLAUDE.md).

## Seguridad

- El servidor comprueba sesión, permiso y datos en cada cambio.
- Lo que un rol no puede ver no sale del servidor.
- Los scripts solo se ejecutan con un código nuevo en cada petición.
- La bitácora guarda quién cambió qué, con el antes y el después, y no admite ediciones.
- Tras 5 intentos de acceso en un minuto, se bloquea temporalmente.

Pendiente: segundo factor, recuperación de contraseña por correo y revisar el bloqueo de intentos en el hosting elegido.

## Actualización de las pantallas

Las vistas no usan caché. Cada 10 segundos, y al cambiar de pantalla, la app pregunta si hubo cambios y muestra «Actualizando…». Con una pestaña abierta, la base de datos se mantiene activa.
