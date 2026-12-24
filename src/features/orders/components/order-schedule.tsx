"use client";

import { useState } from "react";
import { formatDate, type Order } from "@/features/workshop/data";
import { useWorkshop } from "@/features/workshop/store";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { TextField } from "@/shared/ui/field";

/** Programar la orden sin salir de su detalle. */
export function OrderSchedule({ order }: { order: Order }) {
  const { planned, schedule, unschedule, show, can } = useWorkshop();
  const current = planned[order.code] ?? "";
  // Vacío mientras no se toque: entonces se muestra la fecha que ya tiene.
  const [draft, setDraft] = useState("");
  const date = draft || current;
  const manage = can("planning.manage") && order.status !== "done";

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <h2 className="font-display text-xl">Programada</h2>
        <p className="text-sm text-fg-muted">{current ? formatDate(current) : "Sin fecha en el calendario."}</p>
      </div>
      {manage && (
        <form
          className="mt-auto space-y-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!date || date === current) return;
            show(`${order.code} programada el ${formatDate(date)}`);
            schedule(order.code, date);
            setDraft("");
          }}
        >
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-40 flex-1">
              <TextField id="order-date" label="Fecha" type="date" value={date} onChange={(e) => setDraft(e.target.value)} />
            </div>
            <Button type="submit" className="h-12!" disabled={!date || date === current}>
              {current ? "Cambiar" : "Programar"}
            </Button>
          </div>
          {current && (
            <div className="flex justify-end">
              <Button
                variant="ghost"
                onClick={() => {
                  show(`${order.code} sin programar`);
                  unschedule(order.code);
                  setDraft("");
                }}
              >
                Quitar fecha
              </Button>
            </div>
          )}
        </form>
      )}
    </Card>
  );
}
