"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { StatusBadge } from "@/shared/ui/status-badge";
import { formatDate, statuses, type Order, type Status } from "@/features/workshop/data";

/* «Retrasada» la decide la fecha, no el operario. */
const choices: Status[] = ["pending", "active", "done"];

/** Historia 3: abrir orden → nuevo estado. Monta con `key={order.code}`. */
type OrderDetailProps = { order: Order; onSave: (status: Status) => void; onReopen?: () => void };

export function OrderDetail({ order, onSave, onReopen }: OrderDetailProps) {
  const [next, setNext] = useState<Status>(order.status);

  return (
    <Card className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-fg-muted">{order.code}</p>
          <h3 className="font-display text-2xl">{order.product}</h3>
          <p className="text-sm text-fg-muted">
            {order.quantity} und · entrega {formatDate(order.due)}
          </p>
        </div>
        <StatusBadge tone={statuses[order.status].tone}>{statuses[order.status].label}</StatusBadge>
      </div>
      {order.status === "done" && onReopen ? (
        <Button variant="secondary" icon="undo" onClick={onReopen}>
          Deshacer terminada
        </Button>
      ) : (
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          onSave(next);
        }}
      >
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Nuevo estado</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {choices.map((status) => (
              <label
                key={status}
                className="cursor-pointer border border-line px-3 py-3 text-center text-sm font-semibold transition-colors duration-300 hover:border-line-strong has-checked:border-primary has-checked:bg-accent-soft has-focus-visible:outline-2 has-focus-visible:outline-accent"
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
    </Card>
  );
}
