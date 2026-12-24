"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/field";
import { RowActions } from "@/components/ui/row-actions";
import { EmptyState } from "@/components/ui/states";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDate, statuses, type Order } from "./data";

const statusOptions = [
  { value: "all", label: "Todos" },
  ...Object.entries(statuses).map(([value, { label }]) => ({ value, label })),
];

type OrderTableProps = {
  orders: Order[];
  onOpen?: (order: Order) => void;
  onEdit?: (order: Order) => void;
  onDelete?: (order: Order) => void;
};

export function OrderTable({ orders, onOpen, onEdit, onDelete }: OrderTableProps) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");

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
        <div className="overflow-x-auto border border-line bg-surface shadow-soft">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Órdenes de producción</caption>
            <thead className="bg-surface-muted text-xs text-fg-muted">
              <tr>
                {["Orden", "Cantidad", "Entrega", "Estado"].map((heading) => (
                  <th key={heading} scope="col" className={`px-3 py-3 font-semibold sm:px-4 ${heading === "Cantidad" || heading === "Entrega" ? "max-sm:hidden" : ""}`}>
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
                <tr key={order.code} className="transition-colors duration-300 hover:bg-accent-soft">
                  <th scope="row" className="px-3 py-3 font-normal sm:px-4">
                    {onOpen ? (
                      <button type="button" onClick={() => onOpen(order)} className="group flex items-center gap-2 text-left">
                        <span>
                          <span className="block font-semibold underline-offset-4 group-hover:underline">{order.product}</span>
                          <span className="block font-mono text-xs text-fg-muted">{order.code}</span>
                          <span className="block text-xs text-fg-muted sm:hidden">{order.quantity} und · {formatDate(order.due)}</span>
                        </span>
                        <Icon name="arrow" className="size-4 text-accent" />
                      </button>
                    ) : (
                      <>
                        <span className="block font-semibold">{order.product}</span>
                        <span className="block font-mono text-xs text-fg-muted">{order.code}</span>
                        <span className="block text-xs text-fg-muted sm:hidden">{order.quantity} und · {formatDate(order.due)}</span>
                      </>
                    )}
                  </th>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums max-sm:hidden">{order.quantity} und</td>
                  <td className="px-3 py-3 tabular-nums sm:px-4 max-sm:hidden">{formatDate(order.due)}</td>
                  <td className="px-3 py-3 sm:px-4">
                    <StatusBadge tone={statuses[order.status].tone}>{statuses[order.status].label}</StatusBadge>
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
