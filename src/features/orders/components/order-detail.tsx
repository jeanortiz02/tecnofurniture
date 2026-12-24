"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { StatusBadge } from "@/shared/ui/status-badge";
import { formatDate, statuses, type Order, type Status } from "@/features/workshop/data";

/* «Retrasada» la decide la fecha, no el operario. */
const choices: Status[] = ["pending", "active", "done"];

/** Historia 3: abrir orden → nuevo estado. Monta con `key={order.code}`. */
type OrderDetailProps = { order: Order; onSave: (status: Status) => void; onReopen?: () => void; editable?: boolean };

export function OrderDetail({ order, onSave, onReopen, editable = true }: OrderDetailProps) {
  const [next, setNext] = useState<Status>(order.status);

  return (
    <div className="border border-accent/30 bg-surface bg-sand shadow-lift">
      <div className="flex items-start justify-between gap-3 bg-espresso p-5 text-on-ink">
        <div>
          <p className="font-mono text-xs text-caramel">{order.code}</p>
          <h3 className="font-display text-2xl">{order.product}</h3>
          <p className="text-sm text-on-ink-muted">
            {order.quantity} und · entrega {formatDate(order.due)}
          </p>
        </div>
        <StatusBadge tone={statuses[order.status].tone}>{statuses[order.status].label}</StatusBadge>
      </div>
      {editable && (
      <div className="p-5">
      {order.status === "done" && onReopen ? (
        <Button variant="secondary" icon="undo" onClick={onReopen}>
          Deshacer terminada
        </Button>
      ) : (
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          onSave(next);
        }}
      >
        <fieldset className="min-w-64 flex-1">
          <legend className="mb-2 text-sm font-semibold">Nuevo estado</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {choices.map((status) => (
              <label
                key={status}
                className="cursor-pointer border border-accent/25 whitespace-nowrap bg-surface px-1 py-3 text-center text-sm font-semibold transition-colors duration-300 hover:border-accent has-checked:border-primary has-checked:bg-primary has-checked:text-on-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
              >
                <input type="radio" name="status" className="sr-only" checked={next === status} onChange={() => setNext(status)} />
                {statuses[status].label}
              </label>
            ))}
          </div>
        </fieldset>
        <Button type="submit" disabled={next === order.status}>
          Guardar estado
        </Button>
      </form>
      )}
      </div>
      )}
    </div>
  );
}
