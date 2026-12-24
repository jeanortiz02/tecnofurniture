import "server-only";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { authOptions } from "@/features/auth/options";
import { can, isRole, type Permission, type Role } from "@/features/auth/permissions";
import { getPool } from "./db";

function create() {
  const options = authOptions(getPool());
  return betterAuth({ ...options, plugins: [...options.plugins, nextCookies()] });
}

let instance: ReturnType<typeof create> | undefined;
export const getAuth = () => (instance ??= create());

export type SessionUser = { id: string; name: string; email: string; role: Role };

/** La sesión se lee de la base en cada petición; nunca se confía en lo que diga el navegador. */
export async function getUser({ keepAlive = true } = {}): Promise<SessionUser | null> {
  const session = await getAuth().api.getSession({ headers: await headers(), query: { disableRefresh: !keepAlive } });
  if (!session || session.user.banned || !isRole(session.user.role)) return null;
  const { id, name, email, role } = session.user;
  return { id, name, email, role };
}

export async function requireUser(permission?: Permission) {
  const user = await getUser();
  if (!user || (permission && !can(user.role, permission))) throw new Error("No autorizado");
  return user;
}
