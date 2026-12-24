"use client";

import { useState } from "react";
import { AssignmentDialog } from "@/features/resources/components/resource-dialogs";
import type { Order } from "@/features/workshop/data";
import { useWorkshop } from "@/features/workshop/store";
import { Icon } from "@/shared/icons";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { ConfirmDialog } from "@/shared/ui/dialog";

const initials = (name: string) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("");

/** Quién tiene la orden, y cambiarlo si el rol lo permite. */
export function OrderAssignment({ order }: { order: Order }) {
  const { assignments, removeAssignment, show, can } = useWorkshop();
  const manage = can("resources.manage") && order.status !== "done";
  // null: cerrado; "": asignar; un nombre: cambiar esa asignación.
  const [form, setForm] = useState<string | null>(null);
  const [removing, setRemoving] = useState("");
  const own = assignments.filter((item) => item.code === order.code);

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="font-display text-xl">Asignada a</h2>
      {own.length === 0 ? (
        <p className="text-sm text-fg-muted">{order.status === "done" ? "La orden está terminada: ya no ocupa a nadie." : "Nadie tiene esta orden todavía."}</p>
      ) : (
        <ul className="divide-y divide-line">
          {own.map((item) => (
            <li key={item.person} className="flex items-center gap-3 py-3">
              <span aria-hidden className="grid size-11 shrink-0 place-items-center bg-walnut text-sm font-semibold text-on-ink">
                {initials(item.person)}
              </span>
              <p className="min-w-0 flex-1">
                <span className="block font-semibold">{item.person}</span>
                <span className="block text-xs text-fg-muted">{item.machine}</span>
              </p>
              {manage && (
                <>
                  <Button variant="secondary" className="px-3!" onClick={() => setForm(item.person)}>
                    Cambiar
                  </Button>
                  <button
                    type="button"
                    aria-label={`Quitar a ${item.person}`}
                    title="Quitar"
                    onClick={() => setRemoving(item.person)}
                    className="grid size-10 place-items-center text-danger transition-colors duration-300 hover:bg-danger-soft"
                  >
                    <Icon name="trash" className="size-4" />
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {manage && (
        <div className="mt-auto flex justify-end">
          <Button icon="plus" variant={own.length === 0 ? "primary" : "ghost"} onClick={() => setForm("")}>
            {own.length === 0 ? "Asignar persona" : "Añadir otra persona"}
          </Button>
        </div>
      )}
      {form !== null && <AssignmentDialog person={form} code={order.code} onClose={() => setForm(null)} />}
      <ConfirmDialog
        open={removing !== ""}
        danger
        title={`¿Quitar a ${removing}?`}
        description="Deja de tener esta orden y su máquina queda libre."
        confirmLabel="Sí, quitar"
        onClose={() => setRemoving("")}
        onConfirm={() => {
          show(`${removing} ya no tiene ${order.code}`);
          removeAssignment(removing);
        }}
      />
    </Card>
  );
}
