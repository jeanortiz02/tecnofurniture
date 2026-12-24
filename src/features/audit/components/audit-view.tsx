import Link from "next/link";
import { PageHeader } from "@/shared/layout/page-header";
import { buttonClass } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/states";
import { actions, fields, tables } from "../labels";
import type { AuditChange, AuditEntry } from "../list";

const when = new Intl.DateTimeFormat("es-DO", { dateStyle: "short", timeStyle: "short", timeZone: "America/Santo_Domingo" });
/* Campos internos o repetidos en la clave. */
const hidden = new Set(["id", "capacity", "createdAt", "createdBy", "columns", "rows"]);
const show = (value: unknown) => (value === undefined || value === "" || value === null ? "—" : String(value));

function lines({ before, after }: AuditChange) {
  const keys = Object.keys({ ...before, ...after }).filter((key) => !hidden.has(key));
  return keys
    .filter((key) => !before || !after || before[key] !== after[key])
    .map((key) => {
      const label = fields[key] ?? key;
      if (before && after) return `${label}: ${show(before[key])} → ${show(after[key])}`;
      return `${label}: ${show((after ?? before)?.[key])}`;
    });
}

const verb = (change: AuditChange) => (!change.before ? "alta" : !change.after ? "baja" : "cambio");

export function AuditView({ entries, page, hasMore }: { entries: AuditEntry[]; page: number; hasMore: boolean }) {
  return (
    <>
      <PageHeader title="Bitácora" />
      {entries.length === 0 ? (
        <EmptyState title="Sin movimientos" description="Aquí aparecerá cada cambio y quién lo hizo." />
      ) : (
        <Card className="py-1!">
          <ul className="divide-y divide-line">
            {entries.map((entry) => (
              <li key={entry.id} className="border-l-4 border-l-caramel py-3 pl-3 text-sm transition-colors duration-300 hover:bg-accent-soft/60">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <p>
                    <span className="font-semibold">{entry.who}</span> · {actions[entry.action] ?? entry.action}
                  </p>
                  <time className="text-xs text-fg-muted tabular-nums">{when.format(entry.at)}</time>
                </div>
                {entry.detail && entry.detail.length > 0 && (
                  <details className="mt-1">
                    <summary className="cursor-pointer text-xs text-accent">
                      Ver detalle ({entry.detail.length})
                    </summary>
                    <ul className="mt-2 space-y-2 border-l border-line pl-3">
                      {entry.detail.map((change, i) => (
                        <li key={i} className="break-words">
                          <p className="text-xs font-semibold">
                            {tables[change.table] ?? change.table} {change.key} · {verb(change)}
                          </p>
                          <p className="text-xs text-fg-muted">{lines(change).join(" · ")}</p>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}
      <nav aria-label="Páginas" className="mt-4 flex justify-between">
        {page > 1 ? (
          <Link href={`/bitacora?pagina=${page - 1}`} className={buttonClass("ghost")}>
            Más recientes
          </Link>
        ) : (
          <span />
        )}
        {hasMore && (
          <Link href={`/bitacora?pagina=${page + 1}`} className={buttonClass("ghost")}>
            Anteriores
          </Link>
        )}
      </nav>
    </>
  );
}
