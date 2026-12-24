"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment } from "react";
import { PageHeader } from "@/components/page-header";
import { OrderWizard } from "@/components/production/order-wizard";
import { useWorkshop } from "@/components/production/store";
import { buttonClass } from "@/components/ui/button";

export function NewOrderView() {
  const { addOrder, show } = useWorkshop();
  // Next conserva la pantalla al salir: la llave reinicia el asistente en cada visita nueva.
  const { bfcacheId } = useRouter();

  return (
    <>
      <PageHeader title="Nueva orden">
        <Link href="/ordenes" className={buttonClass("ghost")}>
          Volver a órdenes
        </Link>
      </PageHeader>
      <Fragment key={bfcacheId}>
        <OrderWizard onCreate={(product, quantity, due) => show(`${addOrder(product, quantity, due)} creada`)} />
      </Fragment>
    </>
  );
}
