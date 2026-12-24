"use client";

import Link from "next/link";
import { RequirePermission } from "@/features/auth/components/require-permission";
import { PageHeader } from "@/shared/layout/page-header";
import { OrderWizard } from "@/features/orders/components/order-wizard";
import { useWorkshop } from "@/features/workshop/store";
import { buttonClass } from "@/shared/ui/button";

export function NewOrderView() {
  return (
    <RequirePermission permission="orders.manage">
      <NewOrder />
    </RequirePermission>
  );
}

function NewOrder() {
  const { addOrder, show } = useWorkshop();

  return (
    <>
      <PageHeader title="Nueva orden">
        <Link href="/ordenes" className={buttonClass("ghost")}>
          Volver a órdenes
        </Link>
      </PageHeader>
      <OrderWizard onCreate={(product, quantity, due) => show(`${addOrder(product, quantity, due)} creada`)} />
    </>
  );
}
