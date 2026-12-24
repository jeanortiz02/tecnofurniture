import "server-only";
import { headers } from "next/headers";
import { isRole, type Role } from "@/features/auth/permissions";
import { getAuth, requireUser } from "@/server/auth";

export type ManagedUser = { id: string; name: string; email: string; role: Role; self: boolean };

/** Devuelve solo lo que la pantalla muestra. */
export async function listUsers(): Promise<ManagedUser[]> {
  const actor = await requireUser("users.manage");
  const { users } = await getAuth().api.listUsers({ query: { limit: 200 }, headers: await headers() });
  return users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: isRole(user.role) ? user.role : "operario",
    self: user.id === actor.id,
  }));
}
