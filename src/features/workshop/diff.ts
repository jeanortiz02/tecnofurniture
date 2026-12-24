import type { WorkshopState } from "./state.ts";

/* Qué cambió entre dos estados, fila por fila. Sirve para escribir solo eso y para la bitácora. */

export type Row = Record<string, unknown>;

/** Orden: primero las tablas de las que dependen otras. */
export const collections = {
  orders: { key: "code", newestFirst: true, rows: (s: WorkshopState): Row[] => s.orders },
  materials: { key: "name", newestFirst: false, rows: (s: WorkshopState): Row[] => s.stock },
  people: { key: "name", newestFirst: false, rows: (s: WorkshopState): Row[] => s.people.map((name) => ({ name })) },
  machines: { key: "name", newestFirst: false, rows: (s: WorkshopState): Row[] => s.machines.map((name) => ({ name })) },
  assignments: { key: "person", newestFirst: false, rows: (s: WorkshopState): Row[] => s.assignments },
  schedule: { key: "code", newestFirst: false, rows: (s: WorkshopState): Row[] => Object.entries(s.planned).map(([code, date]) => ({ code, date })) },
  finished: { key: "code", newestFirst: true, rows: (s: WorkshopState): Row[] => s.finished },
  suppliers: { key: "id", newestFirst: false, rows: (s: WorkshopState): Row[] => s.suppliers },
  comments: { key: "id", newestFirst: false, rows: (s: WorkshopState): Row[] => s.comments },
  reports: { key: "id", newestFirst: true, rows: (s: WorkshopState): Row[] => s.reports },
};
export type Collection = keyof typeof collections;

export type Change = { table: Collection; key: string; before?: Row; after?: Row };

export function diffState(previous: WorkshopState, next: WorkshopState): Change[] {
  return (Object.keys(collections) as Collection[]).flatMap((table) => {
    const { key, rows } = collections[table];
    const before = rows(previous);
    const after = rows(next);
    const old = new Map(before.map((row) => [String(row[key]), row]));
    const current = new Set(after.map((row) => String(row[key])));
    const removed = before.filter((row) => !current.has(String(row[key])));
    const changes: Change[] = [];
    after.forEach((row, i) => {
      const id = String(row[key]);
      const same = old.get(id);
      if (same) {
        if (JSON.stringify(same) !== JSON.stringify(row)) changes.push({ table, key: id, before: same, after: row });
        return;
      }
      // Misma posición y la anterior desapareció: es un cambio de nombre, no un alta y una baja.
      const renamed = before.length === after.length ? removed.indexOf(before[i]) : -1;
      if (renamed >= 0) {
        const [was] = removed.splice(renamed, 1);
        changes.push({ table, key: String(was[key]), before: was, after: row });
      } else changes.push({ table, key: id, after: row });
    });
    return [...changes, ...removed.map((row) => ({ table, key: String(row[key]), before: row }))];
  });
}
