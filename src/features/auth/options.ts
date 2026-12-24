import type { BetterAuthOptions } from "better-auth";
import { admin } from "better-auth/plugins/admin";
import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements, userAc } from "better-auth/plugins/admin/access";
import type { Pool } from "pg";

/* Configuración compartida por la app y por scripts/setup.ts. */

const ac = createAccessControl(defaultStatements);

export const MIN_PASSWORD = 12;

export function authOptions(database: Pool) {
  return {
    database,
    // En desarrollo Next puede usar otro puerto; en producción solo vale BETTER_AUTH_URL.
    trustedOrigins: process.env.NODE_ENV === "development" ? ["http://localhost:*"] : [],
    emailAndPassword: {
      enabled: true,
      // Nadie se registra solo: las cuentas las crea un supervisor.
      disableSignUp: true,
      minPasswordLength: MIN_PASSWORD,
      maxPasswordLength: 128,
    },
    // Sin caché en cookie: quitar un acceso surte efecto al momento.
    session: { expiresIn: 60 * 60 * 12, updateAge: 60 * 60 },
    rateLimit: {
      enabled: true,
      storage: "database",
      window: 60,
      max: 100,
      customRules: { "/sign-in/email": { window: 60, max: 5 } },
    },
    // La gestión de usuarios pasa solo por acciones del servidor; estas rutas HTTP no se exponen.
    disabledPaths: [
      "/sign-up/email",
      "/update-user",
      "/admin/create-user",
      "/admin/set-role",
      "/admin/get-user",
      "/admin/update-user",
      "/admin/list-users",
      "/admin/list-user-sessions",
      "/admin/ban-user",
      "/admin/unban-user",
      "/admin/impersonate-user",
      "/admin/stop-impersonating",
      "/admin/revoke-user-session",
      "/admin/revoke-user-sessions",
      "/admin/remove-user",
      "/admin/set-user-password",
      "/admin/has-permission",
    ],
    plugins: [
      admin({
        ac,
        roles: {
          supervisor: ac.newRole(adminAc.statements),
          operario: ac.newRole(userAc.statements),
          almacen: ac.newRole(userAc.statements),
        },
        defaultRole: "operario",
        adminRoles: ["supervisor"],
      }),
    ],
  } satisfies BetterAuthOptions;
}
