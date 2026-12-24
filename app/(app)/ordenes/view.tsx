"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import { statuses } from "@/components/production/data";
import { EditOrder } from "@/components/production/edit-dialogs";
import { OrderDetail } from "@/components/production/order-detail";
import { OrderTable } from "@/components/production/order-table";
import { useWorkshop } from "@/components/production/store";
import { buttonClass } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";

export function OrdersView() {
  const { orders, setStatus, removeOrder, show } = useWorkshop();
  const [editing, setEditing] = useState("");
  const [deleting, setDeleting] = useState("");
  const [openCode, setOpenCode] = useState("");
  const open = orders.find((order) => order.code === openCode);
  const edited = orders.find((order) => order.code === editing);

  return (
    <>
      <PageHeader title="Órdenes">
        <Link href="/ordenes/nueva" className={buttonClass()}>
          Nueva orden <Icon name="plus" className="size-4" />
        </Link>
      </PageHeader>
      <div className="space-y-6">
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
        <OrderTable
          orders={orders}
          onEdit={(order) => setEditing(order.code)}
          onDelete={(order) => setDeleting(order.code)}
          onOpen={(order) => {
            setOpenCode(order.code);
            // El detalle está arriba de la tabla.
            window.scrollTo({ top: 0 });
          }}
        />
      </div>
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
