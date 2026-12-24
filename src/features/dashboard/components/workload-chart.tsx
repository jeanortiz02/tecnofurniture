"use client";

import Link from "next/link";
import { useWorkshop } from "@/features/workshop/store";
import { Card } from "@/shared/ui/card";

/** Órdenes abiertas que tiene cada persona; el largo de la barra son sus unidades. */
export function WorkloadChart() {
  const { people, assignments, orders } = useWorkshop();

  const rows = people
    .map((person) => {
      const own = assignments.filter((item) => item.person === person).flatMap((item) => orders.filter((order) => order.code === item.code));
      return { person, orders: own, units: own.reduce((total, order) => total + order.quantity, 0) };
    })
    .sort((a, b) => b.units - a.units);
  const most = Math.max(1, ...rows.map((row) => row.units));

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-xl">Órdenes por persona</h2>
        <p className="text-xs text-fg-muted">La barra muestra las unidades a su cargo</p>
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-fg-muted">No hay personal registrado.</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((row) => (
            <li key={row.person} className="grid grid-cols-[7rem_1fr] items-center gap-3 text-sm sm:grid-cols-[10rem_1fr_13rem]">
              <span className="truncate font-semibold">{row.person}</span>
              <div aria-hidden className="h-6 bg-surface-muted">
                <div className="h-full bg-walnut transition-[width] duration-500 ease-calm" style={{ width: `${(row.units / most) * 100}%` }} />
              </div>
              <span className="text-xs text-fg-muted tabular-nums max-sm:col-start-2">
                {row.orders.length === 0 ? (
                  "Sin órdenes"
                ) : (
                  <>
                    {row.orders.length} {row.orders.length === 1 ? "orden" : "órdenes"} · {row.units} und ·{" "}
                    {row.orders.map((order) => (
                      <Link key={order.code} href={`/ordenes/${order.code}`} className="font-mono text-accent underline underline-offset-2">
                        {order.code}{" "}
                      </Link>
                    ))}
                  </>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
