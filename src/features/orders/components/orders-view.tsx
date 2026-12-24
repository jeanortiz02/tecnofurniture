"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/shared/icons";
import { PageHeader } from "@/shared/layout/page-header";
import { statuses, type Status } from "@/features/workshop/data";
import { ReopenDialog } from "@/features/orders/components/reopen-dialog";
import { EditOrder } from "@/features/orders/components/edit-order";
import { OrderTable } from "@/features/orders/components/order-table";
import { useWorkshop } from "@/features/workshop/store";
import { buttonClass } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/dialog";

export function OrdersView() {
  const { orders, setStatus, removeOrder, show, can } = useWorkshop();
  const manage = can("orders.manage");
  // El Panel abre esta pantalla ya filtrada: /ordenes?estado=late
  const requested = useSearchParams().get("estado") ?? "";
  const initialStatus = Object.hasOwn(statuses, requested) ? (requested as Status) : undefined;
  const [editing, setEditing] = useState("");
  const [deleting, setDeleting] = useState("");
  const [reopening, setReopening] = useState<{ code: string; to: "active" | "pending" }>({ code: "", to: "active" });
  const router = useRouter();
  const edited = orders.find((order) => order.code === editing);

  return (
    <>
      <PageHeader title="Órdenes">
        {manage && (
          <Link href="/ordenes/nueva" className={buttonClass()}>
            Nueva orden <Icon name="plus" className="size-4" />
          </Link>
        )}
      </PageHeader>
      <div className="space-y-6">
        <OrderTable
          key={initialStatus ?? "all"}
          initialStatus={initialStatus}
          orders={orders}
          onStatus={
            can("orders.status")
              ? (order, status) => {
                  // Salir de «Terminada» puede sacar producto del inventario: se confirma.
                  if (order.status === "done" && (status === "active" || status === "pending")) {
                    setReopening({ code: order.code, to: status });
                    return;
                  }
                  show(`${order.code}: ${statuses[status].label}`);
                  setStatus(order.code, status);
                }
              : undefined
          }
          onEdit={manage ? (order) => setEditing(order.code) : undefined}
          onDelete={manage ? (order) => setDeleting(order.code) : undefined}
          onOpen={(order) => router.push(`/ordenes/${order.code}`)}
        />
      </div>
      <ReopenDialog {...reopening} onClose={() => setReopening({ code: "", to: "active" })} />
      {edited && <EditOrder order={edited} onClose={() => setEditing("")} />}
      <ConfirmDialog
        open={deleting !== ""}
        danger
        title={`¿Eliminar ${deleting}?`}
        description="Sale también del calendario y libera sus recursos. No se puede deshacer."
        confirmLabel="Sí, eliminar"
        onClose={() => setDeleting("")}
        onConfirm={() => {
          removeOrder(deleting);
          show(`${deleting} eliminada`);
        }}
      />
    </>
  );
}
