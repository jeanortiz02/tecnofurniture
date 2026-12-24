"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { statuses } from "@/features/workshop/data";
import { useWorkshop } from "@/features/workshop/store";
import { PageHeader } from "@/shared/layout/page-header";
import { buttonClass } from "@/shared/ui/button";
import { EmptyState } from "@/shared/ui/states";
import { OrderAssignment } from "./order-assignment";
import { OrderComments } from "./order-comments";
import { OrderDetail } from "./order-detail";
import { OrderSchedule } from "./order-schedule";
import { ReopenDialog } from "./reopen-dialog";

/** Pantalla de una orden: estado, quién la tiene y cuándo está programada. */
export function OrderView() {
  const { code } = useParams<{ code: string }>();
  const { orders, setStatus, show, can } = useWorkshop();
  const [reopening, setReopening] = useState("");
  const order = orders.find((item) => item.code === code);
  const back = (
    <Link href="/ordenes" className={buttonClass("ghost")}>
      Volver a órdenes
    </Link>
  );

  if (!order) return <EmptyState title="Orden no encontrada" description="Puede que se haya eliminado." action={back} />;

  return (
    <>
      <PageHeader title="Detalle de orden">{back}</PageHeader>
      <div className="space-y-6">
        <OrderDetail
      key={`${order.code}-${order.status}`}
      order={order}
      editable={can("orders.status")}
      onReopen={() => setReopening(order.code)}
      onSave={(status) => {
        show(`${order.code}: ${statuses[status].label}`);
        setStatus(order.code, status);
      }}
    />
        <div className="grid gap-6 md:grid-cols-2">
          <OrderAssignment order={order} />
          <OrderSchedule order={order} />
        </div>
        <OrderComments code={order.code} />
      </div>
      <ReopenDialog code={reopening} onClose={() => setReopening("")} />
    </>
  );
}
