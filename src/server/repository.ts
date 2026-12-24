import type { PoolClient, Pool } from "pg";
import { collections, diffState, type Change, type Collection, type Row } from "../features/workshop/diff.ts";
import type { WorkshopState } from "../features/workshop/state.ts";

/* Traduce entre las tablas y el estado. Los nombres de tabla y columna salen de aquí, nunca del usuario;
   los valores van siempre como parámetros. */

type Db = Pool | PoolClient;

const columns: Record<Collection, Record<string, string>> = {
  orders: { code: "code", product: "product", quantity: "quantity", due: "due", status: "status" },
  materials: { name: "name", unit: "unit", quantity: "quantity", minimum: "minimum", capacity: "capacity" },
  people: { name: "name" },
  machines: { name: "name" },
  assignments: { person: "person", machine: "machine", code: "code" },
  schedule: { code: "code", date: "date" },
  finished: { code: "code", product: "product", quantity: "quantity" },
  suppliers: { id: "id", name: "name", contact: "contact", phone: "phone", email: "email", supplies: "supplies" },
  comments: { id: "id", code: "code", author: "author", text: "body", createdAt: "created_at" },
  reports: { id: "id", type: "type", from: "from_date", to: "to_date", createdAt: "created_at", createdBy: "created_by", columns: "col_names", rows: "data_rows" },
};
const names = Object.keys(columns) as Collection[];

/** Una sola consulta: todo sale de la misma foto de la base. */
export async function readState(db: Db): Promise<WorkshopState> {
  const lists = names.map((table) => {
    const fields = Object.entries(columns[table]).map(([field, column]) => `'${field}', ${column}`).join(", ");
    const order = collections[table].newestFirst ? "seq DESC" : "seq ASC";
    return `(SELECT coalesce(json_agg(json_build_object(${fields}) ORDER BY ${order}), '[]') FROM ${table}) AS ${table}`;
  });
  const { rows } = await db.query(`SELECT ${lists.join(", ")}, (SELECT coalesce(json_object_agg(name, value), '{}') FROM counters) AS counters`);
  const data = rows[0];
  return {
    orders: data.orders,
    stock: data.materials,
    people: data.people.map((row: { name: string }) => row.name),
    machines: data.machines.map((row: { name: string }) => row.name),
    assignments: data.assignments,
    planned: Object.fromEntries(data.schedule.map((row: { code: string; date: string }) => [row.code, row.date])),
    finished: data.finished,
    suppliers: data.suppliers,
    comments: data.comments,
    lastComment: data.counters.lastComment ?? 0,
    reports: data.reports.map((r: WorkshopState["reports"][number]) => ({ ...r, from: r.from ?? "", to: r.to ?? "" })),
    lastOrder: data.counters.lastOrder ?? 0,
    lastSupplier: data.counters.lastSupplier ?? 0,
    lastReport: data.counters.lastReport ?? 0,
  };
}

function values(table: Collection, row: Row) {
  return Object.keys(columns[table]).map((field) => {
    const value = row[field];
    if (field === "columns" || field === "rows") return JSON.stringify(value);
    return (field === "from" || field === "to") && value === "" ? null : value;
  });
}

async function save(db: Db, { table, key, before, after }: Change) {
  const spec = columns[table];
  const list = Object.values(spec);
  const id = collections[table].key;
  const params = values(table, after!);
  if (before && String(before[id]) !== String(after![id])) {
    const set = list.map((column, i) => `${column} = $${i + 1}`).join(", ");
    await db.query(`UPDATE ${table} SET ${set} WHERE ${spec[id]} = $${list.length + 1}`, [...params, key]);
    return;
  }
  const marks = list.map((_, i) => `$${i + 1}`).join(", ");
  const update = list.map((column) => `${column} = EXCLUDED.${column}`).join(", ");
  await db.query(`INSERT INTO ${table} (${list.join(", ")}) VALUES (${marks}) ON CONFLICT (${spec[id]}) DO UPDATE SET ${update}`, params);
}

/** Escribe solo lo que cambió. Llamar dentro de una transacción. */
export async function writeChanges(db: Db, previous: WorkshopState, next: WorkshopState) {
  const changes = diffState(previous, next);
  // Las bajas, de las tablas dependientes hacia sus padres.
  for (const change of changes.filter((c) => !c.after).reverse()) {
    const { key } = collections[change.table];
    await db.query(`DELETE FROM ${change.table} WHERE ${columns[change.table][key]} = $1`, [change.key]);
  }
  // Las altas, en orden de tabla; dentro de una, primero la más antigua.
  for (const table of names) {
    const own = changes.filter((c) => c.table === table && c.after);
    if (collections[table].newestFirst) own.reverse();
    for (const change of own) await save(db, change);
  }
  for (const counter of ["lastOrder", "lastSupplier", "lastReport", "lastComment"] as const) {
    await db.query("INSERT INTO counters (name, value) VALUES ($1, $2) ON CONFLICT (name) DO UPDATE SET value = EXCLUDED.value", [counter, next[counter]]);
  }
  return changes;
}

/** Un solo cambio a la vez: la siguiente transacción espera. */
export const lockWorkshop = (db: Db) => db.query("SELECT pg_advisory_xact_lock(7261)");

/** La bitácora no necesita el contenido entero de un reporte. */
const summary = (row?: Row) => (row && "rows" in row ? { id: row.id, type: row.type, from: row.from, to: row.to } : row);

export async function writeAudit(db: Db, user: { id: string; name: string }, action: string, detail: unknown) {
  const { rows } = await db.query("INSERT INTO audit_log (user_id, user_name, action, detail) VALUES ($1, $2, $3, $4) RETURNING id", [user.id, user.name, action, JSON.stringify(detail)]);
  return Number(rows[0].id);
}

/** Cada cambio deja una fila en la bitácora: su último número dice si hay algo nuevo. */
export async function readVersion(db: Db) {
  const { rows } = await db.query("SELECT coalesce(max(id), 0) AS version FROM audit_log");
  return Number(rows[0].version);
}

export const auditDetail = (changes: Change[]) => changes.map((c) => ({ table: c.table, key: c.key, before: summary(c.before), after: summary(c.after) }));
