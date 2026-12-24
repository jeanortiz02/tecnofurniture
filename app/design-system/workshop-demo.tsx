"use client";

import { useState } from "react";
import { formatDate, sampleOrders, statuses } from "@/components/production/data";
import { FinishedProduct } from "@/components/production/finished-product";
import { MaterialEntry } from "@/components/production/material-entry";
import { OrderDetail } from "@/components/production/order-detail";
import { OrderTable } from "@/components/production/order-table";
import { ResourceAssign } from "@/components/production/resource-assign";
import { ScheduleCalendar } from "@/components/production/schedule-calendar";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";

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
  const [orders, setOrders] = useState(sampleOrders);
  const [openCode, setOpenCode] = useState(sampleOrders[0].code);
  const [confirming, setConfirming] = useState(false);
  const { show, toast } = useToast();
  const open = orders.find((order) => order.code === openCode);

  return (
    <div className="space-y-10">
      <div className="grid gap-3 md:grid-cols-3">
        <LoadingState />
        <EmptyState title="Aún no hay órdenes" description="Crea la primera para empezar." action={<Button icon="plus">Crear orden</Button>} />
        <ErrorState description="Revisa tu conexión e inténtalo de nuevo." onRetry={() => show("Reintentando…")} />
      </div>

      <Task title="Órdenes">
        <OrderTable orders={orders} onOpen={(order) => setOpenCode(order.code)} />
      </Task>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Task title="Actualizar estado">
          {open && (
            <OrderDetail
              key={`${open.code}-${open.status}`}
              order={open}
              onSave={(status) => {
                setOrders(orders.map((order) => (order.code === open.code ? { ...order, status } : order)));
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
            orders={orders.filter((order) => order.status !== "done")}
            initialMonth="2027-01"
            onSchedule={(code, date) => show(`${code} programada el ${formatDate(date)}`)}
          />
        </Task>
        <Task title="Entrada de material">
          <MaterialEntry onSaved={show} />
        </Task>
        <div className="space-y-6">
          <Task title="Producto terminado">
            <FinishedProduct orders={orders} onSaved={show} />
          </Task>
          <Task title="Asignar recursos">
            <ResourceAssign orders={orders} onSaved={show} />
          </Task>
        </div>
      </div>

      <ConfirmDialog
        open={confirming}
        danger
        title={`¿Cancelar ${openCode}?`}
        description="La orden saldrá de la lista. No se puede deshacer."
        confirmLabel="Sí, cancelar"
        onClose={() => setConfirming(false)}
        onConfirm={() => {
          const rest = orders.filter((order) => order.code !== openCode);
          setOrders(rest);
          setOpenCode(rest[0]?.code ?? "");
          show(`${openCode} cancelada`);
        }}
      />
      {toast}
    </div>
  );
}
