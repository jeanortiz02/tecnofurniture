"use client";

import { useState } from "react";
import { useWorkshop } from "@/features/workshop/store";
import { Icon } from "@/shared/icons";
import { Button } from "@/shared/ui/button";
import { SelectField, TextField } from "@/shared/ui/field";
import { RowActions } from "@/shared/ui/row-actions";
import { EmptyState } from "@/shared/ui/states";
import { StatusBadge } from "@/shared/ui/status-badge";
import { formatDate, statuses, type Order, type Status } from "@/features/workshop/data";
import { StatusSwitch } from "./status-switch";

const statusOptions = [
  { value: "all", label: "Todos" },
  ...Object.entries(statuses).map(([value, { label }]) => ({ value, label })),
];

type OrderTableProps = {
  orders: Order[];
  /** Filtro con el que se abre la tabla. */
  initialStatus?: Status;
  onOpen?: (order: Order) => void;
  onEdit?: (order: Order) => void;
  onDelete?: (order: Order) => void;
  /** Si se da, el estado se cambia desde la misma fila. */
  onStatus?: (order: Order, status: Status) => void;
};

export function OrderTable({ orders, initialStatus, onOpen, onEdit, onDelete, onStatus }: OrderTableProps) {
  const [query, setQuery] = useState("");
  const { assignments } = useWorkshop();
  const assigned = (code: string) => assignments.filter((item) => item.code === code);
  const [status, setStatus] = useState<string>(initialStatus ?? "all");

  const text = query.trim().toLowerCase();
  const visible = orders.filter(
    (order) =>
      (status === "all" || order.status === status) &&
      `${order.code} ${order.product}`.toLowerCase().includes(text),
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_14rem]">
        <TextField id="order-search" label="Buscar" type="search" placeholder="Código o producto" value={query} onChange={(e) => setQuery(e.target.value)} />
        <SelectField id="order-status-filter" label="Estado" options={statusOptions} value={status} onChange={(e) => setStatus(e.target.value)} />
      </div>
      {visible.length === 0 ? (
        <EmptyState
          title="Sin resultados"
          description="Cambia la búsqueda o el estado."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setQuery("");
                setStatus("all");
              }}
            >
              Quitar filtros
            </Button>
          }
        />
      ) : (
        <div className="overflow-x-auto border border-line bg-surface bg-sand shadow-lift">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Órdenes de producción</caption>
            <thead className="bg-espresso text-xs text-on-ink">
              <tr>
                {["Orden", "Cantidad", "Entrega", "Asignada a", "Estado"].map((heading) => (
                  <th key={heading} scope="col" className={`px-3 py-3 font-semibold sm:px-4 ${heading === "Cantidad" || heading === "Entrega" || heading === "Asignada a" ? "max-sm:hidden" : ""} ${heading === "Cantidad" ? "w-28 text-right" : ""}`}>
                    {heading}
                  </th>
                ))}
                {onEdit && onDelete && (
                  <th scope="col">
                    <span className="sr-only">Acciones</span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visible.map((order) => (
                <tr
                  key={order.code}
                  // Con el ratón vale toda la fila; con teclado, el nombre de la orden.
                  onClick={
                    onOpen &&
                    ((event) => {
                      if (!(event.target as Element).closest("button, select, a, input")) onOpen(order);
                    })
                  }
                  className={`group/row transition-colors duration-300 hover:bg-accent-soft ${onOpen ? "cursor-pointer" : ""}`}
                >
                  <th scope="row" className="px-3 py-3 font-normal sm:px-4">
                    {onOpen ? (
                      <button type="button" onClick={() => onOpen(order)} className="group flex items-center gap-2 text-left">
                        <span>
                          <span className="block font-semibold underline-offset-4 group-hover/row:text-accent group-hover/row:underline group-focus-visible:underline">{order.product}</span>
                          <span className="block font-mono text-xs text-fg-muted">{order.code}</span>
                          <span className="block text-xs text-fg-muted sm:hidden">{order.quantity} und · {formatDate(order.due)}</span>
                          {assigned(order.code).map((item) => (
                            <span key={item.person} className="block text-xs font-semibold sm:hidden">
                              {item.person} · {item.machine}
                            </span>
                          ))}
                        </span>
                        <Icon name="arrow" className="size-4 text-accent transition-transform duration-300 ease-calm group-hover/row:translate-x-1.5" />
                      </button>
                    ) : (
                      <>
                        <span className="block font-semibold">{order.product}</span>
                        <span className="block font-mono text-xs text-fg-muted">{order.code}</span>
                        <span className="block text-xs text-fg-muted sm:hidden">{order.quantity} und · {formatDate(order.due)}</span>
                          {assigned(order.code).map((item) => (
                            <span key={item.person} className="block text-xs font-semibold sm:hidden">
                              {item.person} · {item.machine}
                            </span>
                          ))}
                      </>
                    )}
                  </th>
                  <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums sm:px-4 max-sm:hidden">{order.quantity} und</td>
                  <td className="px-3 py-3 tabular-nums sm:px-4 max-sm:hidden">{formatDate(order.due)}</td>
                  <td className="px-3 py-3 sm:px-4 max-sm:hidden">
                    {assigned(order.code).map((item) => (
                      <span key={item.person} className="block">
                        <span className="block">{item.person}</span>
                        <span className="block text-xs text-fg-muted">{item.machine}</span>
                      </span>
                    ))}
                    {assigned(order.code).length === 0 && <span className="text-fg-muted">{order.status === "done" ? "—" : "Sin asignar"}</span>}
                  </td>
                  <td className="px-3 py-3 sm:px-4">
                    {onStatus ? (
                      <StatusSwitch order={order} onChange={(status) => onStatus(order, status)} />
                    ) : (
                      <StatusBadge tone={statuses[order.status].tone}>{statuses[order.status].label}</StatusBadge>
                    )}
                  </td>
                  {onEdit && onDelete && (
                    <td className="pr-2">
                      <RowActions stacked name={order.code} onEdit={() => onEdit(order)} onDelete={() => onDelete(order)} />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
