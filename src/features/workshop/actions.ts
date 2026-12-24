"use server";

import type { Role } from "@/features/auth/permissions";
import { getUser } from "@/server/auth";
import { loadState, loadVersion, saveCommand } from "@/server/workshop";
import { CommandError, type Command } from "./commands";
import { visibleState, type WorkshopState } from "./state";

export type Result = { ok: true; state: WorkshopState; version: number } | { ok: false; error: string; state?: WorkshopState; version?: number };
export type Sync = { expired: true } | { expired: false; role: Role; changed: null | { version: number; state: WorkshopState } };

/** ¿Hay algo nuevo desde `known`? Preguntar no alarga la sesión. */
export async function sync(known: number): Promise<Sync> {
  const user = await getUser({ keepAlive: false });
  if (!user) return { expired: true };
  if ((await loadVersion()) === known) return { expired: false, role: user.role, changed: null };
  const { version, state } = await loadState();
  return { expired: false, role: user.role, changed: { version, state: visibleState(state, user.role) } };
}

/** Puerta pública: cualquiera puede llamarla, así que aquí se comprueba todo de nuevo. */
export async function execute(command: Command): Promise<Result> {
  const user = await getUser();
  if (!user) return { ok: false, error: "Tu sesión terminó. Vuelve a entrar." };
  try {
    const { version, state } = await saveCommand(command, { id: user.id, role: user.role, name: user.name, now: new Date() });
    return { ok: true, version, state: visibleState(state, user.role) };
  } catch (error) {
    // Los errores internos no se muestran al usuario.
    if (!(error instanceof CommandError)) {
      console.error(error);
      return { ok: false, error: "No se pudo guardar. Inténtalo de nuevo." };
    }
    const { version, state } = await loadState();
    return { ok: false, error: error.message, version, state: visibleState(state, user.role) };
  }
}
