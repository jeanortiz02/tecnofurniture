"use server";

import { headers } from "next/headers";
import { MIN_PASSWORD } from "@/features/auth/options";
import { isRole, type Role } from "@/features/auth/permissions";
import { getAuth, requireUser } from "@/server/auth";
import { getPool } from "@/server/db";
import { writeAudit } from "@/server/repository";
import { listUsers, type ManagedUser } from "./list";

type Result = { ok: true; users: ManagedUser[] } | { ok: false; error: string };

class Invalid extends Error {}

const need = (condition: boolean, message: string) => {
  if (!condition) throw new Invalid(message);
};

/** Solo un supervisor, y queda anotado quién hizo qué. */
type Account = { email: string; role: string };

const account = async (id: string) =>
  (await getPool().query<Account>(`SELECT email, role FROM "user" WHERE id = $1`, [id])).rows[0];

async function asSupervisor(action: string, run: (actorId: string) => Promise<object>): Promise<Result> {
  try {
    const actor = await requireUser("users.manage");
    // La bitácora guarda correo y rol; nunca contraseñas.
    await writeAudit(getPool(), actor, action, [await run(actor.id)]);
    return { ok: true, users: await listUsers() };
  } catch (error) {
    if (error instanceof Invalid) return { ok: false, error: error.message };
    console.error(error);
    return { ok: false, error: "No se pudo completar. Revisa los datos." };
  }
}

const checkPassword = (password: unknown) =>
  need(typeof password === "string" && password.length >= MIN_PASSWORD && password.length <= 128, `La contraseña necesita ${MIN_PASSWORD} caracteres o más.`);

export async function createUser(input: { name: string; email: string; password: string; role: Role }) {
  return asSupervisor("user.create", async () => {
    need(typeof input?.name === "string" && input.name.trim().length > 0 && input.name.length <= 60, "Escribe el nombre.");
    need(typeof input.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email) && input.email.length <= 100, "Correo no válido.");
    need(isRole(input.role), "Rol no válido.");
    checkPassword(input.password);
    await getAuth().api.createUser({
      body: { name: input.name.trim(), email: input.email.trim().toLowerCase(), password: input.password, role: input.role },
      headers: await headers(),
    });
    return { table: "users", key: input.email.trim().toLowerCase(), after: { name: input.name.trim(), role: input.role } };
  });
}

/** Sin contraseña solo cambia el rol. Cualquier cambio cierra las sesiones de esa persona. */
export async function updateUser(input: { id: string; role: Role; password?: string }) {
  return asSupervisor("user.update", async (actorId) => {
    need(typeof input?.id === "string" && input.id !== actorId, "No puedes cambiar tu propia cuenta aquí.");
    need(isRole(input.role), "Rol no válido.");
    if (input.password) checkPassword(input.password);
    const context = { headers: await headers() };
    const before = await account(input.id);
    need(Boolean(before), "El usuario ya no existe.");
    await getAuth().api.setRole({ body: { userId: input.id, role: input.role }, ...context });
    if (input.password) await getAuth().api.setUserPassword({ body: { userId: input.id, newPassword: input.password }, ...context });
    await getAuth().api.revokeUserSessions({ body: { userId: input.id }, ...context });
    return {
      table: "users",
      key: before.email,
      before: { role: before.role },
      after: { role: input.role, ...(input.password ? { password: "cambiada" } : {}) },
    };
  });
}

export async function removeUser(id: string) {
  return asSupervisor("user.remove", async (actorId) => {
    need(typeof id === "string" && id !== actorId, "No puedes eliminar tu propia cuenta.");
    const before = await account(id);
    need(Boolean(before), "El usuario ya no existe.");
    await getAuth().api.removeUser({ body: { userId: id }, headers: await headers() });
    return { table: "users", key: before.email, before: { role: before.role } };
  });
}
