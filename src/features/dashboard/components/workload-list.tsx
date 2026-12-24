"use client";

import Link from "next/link";
import { useWorkshop } from "@/features/workshop/store";
import { Card } from "@/shared/ui/card";

/** Cuántas órdenes abiertas tiene cada persona y cuáles son. */
export function WorkloadList() {
  const { people, assignments, orders } = useWorkshop();

  const rows = people
    .map((person) => {
      const codes = assignments
        .filter((item) => item.person === person && orders.some((order) => order.code === item.code && order.status !== "done"))
        .map((item) => item.code);
      return { person, codes };
    })
    .sort((a, b) => b.codes.length - a.codes.length || a.person.localeCompare(b.person, "es"));


  return (
    <Card className="space-y-3">
      <h2 className="font-display text-xl">Órdenes por persona</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-fg-muted">No hay personal registrado.</p>
      ) : (
        <ul className="divide-y divide-line">
          {rows.map(({ person, codes }) => (
            <li key={person} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-3 text-sm sm:grid-cols-[12rem_6rem_1fr]">
              <span className="truncate font-semibold">{person}</span>
              {codes.length === 0 ? (
                <span className="text-fg-muted">Sin órdenes</span>
              ) : (
                <>
                  <span className="tabular-nums">
                    <span className="font-display text-xl">{codes.length}</span> {codes.length === 1 ? "orden" : "órdenes"}
                  </span>
                  <ul aria-label={`Órdenes de ${person}`} className="flex flex-wrap gap-2 max-sm:col-span-2">
                    {codes.map((code) => (
                      <li key={code}>
                        <Link
                          href={`/ordenes/${code}`}
                          className="block border border-line bg-surface px-3 py-1.5 font-mono text-xs text-accent transition-colors duration-300 hover:bg-accent-soft"
                        >
                          {code}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
