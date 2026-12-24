"use client";

import { useState } from "react";
import { statuses } from "@/features/workshop/data";
import { FinishedProduct } from "@/features/finished/components/finished-product";
import { MaterialEntry } from "@/features/inventory/components/material-entry";
import { OrderDetail } from "@/features/orders/components/order-detail";
import { OrderTable } from "@/features/orders/components/order-table";
import { ResourceAssign } from "@/features/resources/components/resource-assign";
import { ScheduleCalendar } from "@/features/planning/components/schedule-calendar";
import { useWorkshop, WorkshopProvider } from "@/features/workshop/store";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/dialog";
import { EmptyState, ErrorState, LoadingState } from "@/shared/ui/states";

function Task({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 space-y-3">
      <h3 className="font-display text-xl">{title}</h3>
      {children}
    </div>
  );
}

/** Todas las tareas comparten las órdenes: terminar una la habilita para inventario. */
export function WorkshopDemo() {
  return (
    <WorkshopProvider>
      <Tasks />
    </WorkshopProvider>
  );
}

function Tasks() {
  const { orders, setStatus, show } = useWorkshop();
  const [openCode, setOpenCode] = useState(orders[0].code);
  const [cancelled, setCancelled] = useState<string[]>([]);
  const [confirming, setConfirming] = useState(false);
  const listed = orders.filter((order) => !cancelled.includes(order.code));
  const open = listed.find((order) => order.code === openCode) ?? listed[0];

  return (
    <div className="space-y-10">
      <div className="grid gap-3 md:grid-cols-3">
        <LoadingState />
        <EmptyState title="Aún no hay órdenes" description="Crea la primera para empezar." action={<Button icon="plus">Crear orden</Button>} />
        <ErrorState description="Revisa tu conexión e inténtalo de nuevo." onRetry={() => show("Reintentando…")} />
      </div>

      <Task title="Órdenes">
        <OrderTable orders={listed} onOpen={(order) => setOpenCode(order.code)} />
      </Task>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Task title="Actualizar estado">
          {open && (
            <OrderDetail
              key={`${open.code}-${open.status}`}
              order={open}
              onSave={(status) => {
                setStatus(open.code, status);
                show(`${open.code}: ${statuses[status].label}`);
              }}
            />
          )}
          <Button variant="danger" onClick={() => setConfirming(true)}>
            Cancelar orden
          </Button>
        </Task>
        <Task title="Programar">
          <ScheduleCalendar
            orders={listed.filter((order) => order.status !== "done")}
            initialMonth="2027-01"
            onSaved={show}
          />
        </Task>
        <Task title="Entrada de material">
          <MaterialEntry onSaved={show} />
        </Task>
        <div className="space-y-6">
          <Task title="Producto terminado">
            <FinishedProduct orders={listed} onSaved={show} />
          </Task>
          <Task title="Asignar recursos">
            <ResourceAssign orders={listed} onSaved={show} />
          </Task>
        </div>
      </div>

      <ConfirmDialog
        open={confirming}
        danger
        title={`¿Cancelar ${open?.code}?`}
        description="La orden saldrá de la lista. No se puede deshacer."
        confirmLabel="Sí, cancelar"
        onClose={() => setConfirming(false)}
        onConfirm={() => {
          if (!open) return;
          setCancelled([...cancelled, open.code]);
          show(`${open.code} cancelada`);
        }}
      />
    </div>
  );
}
