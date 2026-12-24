/* Añade datos de ejemplo pasando por los mismos comandos (y validaciones) que la app.
   No borra nada y solo se aplica una vez.  Uso: npm run db:seed */
import { Pool } from "pg";
import { applyCommand, CommandError, type Command } from "../src/features/workshop/commands.ts";
import type { WorkshopState } from "../src/features/workshop/state.ts";
import { connectionString } from "../src/server/db.ts";
import { auditDetail, lockWorkshop, readState, writeAudit, writeChanges } from "../src/server/repository.ts";

if (!process.env.DATABASE_URL) {
  console.error("Completa DATABASE_URL en .env.local");
  process.exit(1);
}

const actor = { role: "supervisor" as const, name: "Datos de ejemplo", now: new Date() };
const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
const MARK = "Maderas del Cibao";

// Teléfonos 555 y correos .test: ninguno es real.
const supplier = (name: string, supplies: string, contact: string, n: number, domain: string) => ({
  type: "supplier.add",
  supplier: { name, supplies, contact, phone: `809-555-01${n}`, email: `ventas@${domain}.test` },
});
const material = (name: string, unit: string, quantity: number, minimum: number) => ({
  type: "material.add",
  material: { name, unit, quantity, minimum },
});
const order = (product: string, quantity: number, days: number) => ({ type: "order.add", product, quantity, due: inDays(days) });

function seed(start: WorkshopState) {
  let state = start;
  let added = 0;
  // Lo que ya exista (mismo nombre) se deja como está.
  const run = (command: Command) => {
    try {
      state = applyCommand(state, command, actor);
      added += 1;
      return true;
    } catch (error) {
      if (!(error instanceof CommandError)) throw error;
      return false;
    }
  };
  const lastCode = () => `OP-${String(state.lastOrder).padStart(4, "0")}`;

  [
    supplier(MARK, "Madera de pino y caoba", "Rafael Núñez", 10, "maderascibao"),
    supplier("Herrajes del Caribe", "Bisagras, tornillos y correderas", "Yolanda Reyes", 22, "herrajescaribe"),
    supplier("Pinturas La Veta", "Barniz, sellador y tintes", "Héctor Marte", 34, "pinturaslaveta"),
    supplier("Tapicería Don Julio", "Espuma y tela", "Julio Ferreras", 47, "tapiceriadonjulio"),
    material("Caoba", "tablas", 45, 20),
    material("Cola blanca", "L", 6, 10),
    material("Lija", "und", 180, 50),
    material("Sellador", "L", 25, 8),
    material("Espuma", "m", 4, 12),
    material("Tornillos", "kg", 30, 10),
  ].forEach(run);

  for (const [kind, name] of [["person", "Pedro Castillo"], ["person", "Carmen Jiménez"], ["machine", "Taladro de banco"], ["machine", "Router CNC"]]) {
    run({ type: "resource.add", kind, name });
  }

  // Órdenes en distintos estados, con su fecha en el calendario.
  const orders: [string, number, number, "pending" | "active" | "done"][] = [
    ["Silla de oficina", 20, 12, "active"],
    ["Armario", 3, 18, "pending"],
    ["Cama", 5, 25, "pending"],
    ["Mesa de comedor", 2, 9, "active"],
    ["Silla de oficina", 8, 3, "done"],
    ["Armario", 1, 5, "done"],
  ];
  const codes: Record<string, string[]> = { pending: [], active: [], done: [] };
  orders.forEach(([product, quantity, days, status], i) => {
    if (!run(order(product, quantity, days))) return;
    const code = lastCode();
    codes[status].push(code);
    if (status !== "pending") run({ type: "order.status", code, status });
    if (status !== "done") run({ type: "plan.set", code, date: inDays(2 + i * 2) });
  });

  // Una orden terminada entra al inventario; la otra queda por ingresar.
  if (codes.done[0]) run({ type: "finished.receive", code: codes.done[0], quantity: 8 });
  if (codes.active[0]) run({ type: "assignment.add", entry: { code: codes.active[0], person: "Ana Peralta", machine: "Lijadora" } });
  if (codes.active[1]) run({ type: "assignment.add", entry: { code: codes.active[1], person: "Pedro Castillo", machine: "Router CNC" } });
  for (const reportType of ["production", "inventory", "suppliers"]) run({ type: "report.generate", reportType });

  return { state, added };
}

const pool = new Pool({ connectionString: connectionString(process.env.DATABASE_URL), max: 1 });
const client = await pool.connect();
try {
  await client.query("BEGIN");
  await lockWorkshop(client);
  const previous = await readState(client);
  if (previous.suppliers.some((item) => item.name === MARK)) {
    console.log("Los datos de ejemplo ya estaban cargados; no se cambió nada.");
  } else {
    const { state, added } = seed(previous);
    const changes = await writeChanges(client, previous, state);
    await writeAudit(client, { id: "script", name: actor.name }, "data.seed", auditDetail(changes));
    console.log(`Cambios aplicados: ${added}.`);
    console.log(
      `Órdenes ${state.orders.length} · Materiales ${state.stock.length} · Proveedores ${state.suppliers.length} · ` +
        `Personas ${state.people.length} · Máquinas ${state.machines.length} · Terminados ${state.finished.length} · Reportes ${state.reports.length}`,
    );
  }
  await client.query("COMMIT");
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
}
