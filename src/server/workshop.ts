import "server-only";
import { applyCommand, type Actor, type Command } from "@/features/workshop/commands";
import { getPool } from "./db";
import { auditDetail, lockWorkshop, readState, readVersion, writeAudit, writeChanges } from "./repository";

export const loadVersion = () => readVersion(getPool());

/** El número se lee antes: si alguien cambia algo en medio, solo se vuelve a actualizar. */
export async function loadState() {
  const version = await loadVersion();
  return { version, state: await readState(getPool()) };
}

/** Aplica un cambio en una transacción y lo deja en la bitácora con su antes y después. */
export async function saveCommand(command: Command, actor: Actor & { id: string }) {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await lockWorkshop(client);
    const previous = await readState(client);
    const next = applyCommand(previous, command, actor);
    const changes = await writeChanges(client, previous, next);
    const version = await writeAudit(client, actor, command.type, auditDetail(changes));
    await client.query("COMMIT");
    return { version, state: next };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
