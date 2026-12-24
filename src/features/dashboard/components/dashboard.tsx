"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/shared/icons";
import { PageHeader } from "@/shared/layout/page-header";
import { OrderTable } from "@/features/orders/components/order-table";
import { WorkloadChart } from "@/features/dashboard/components/workload-chart";
import { useWorkshop } from "@/features/workshop/store";
import { buttonClass } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { StatCard } from "@/shared/ui/stat-card";
import { StockMeter } from "@/shared/ui/stock-meter";

export function Dashboard() {
  const { orders, stock, finished, can } = useWorkshop();
  const router = useRouter();
  const count = (status: string) => String(orders.filter((order) => order.status === status).length);
  const units = finished.reduce((total, item) => total + item.quantity, 0);
  const low = stock.filter((item) => item.quantity <= item.minimum);

  return (
    <div className="space-y-6">
      <PageHeader title="Hoy en el taller">
        {can("orders.manage") && (
          <Link href="/ordenes/nueva" className={buttonClass()}>
            Nueva orden <Icon name="plus" className="size-4" />
          </Link>
        )}
      </PageHeader>
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard featured icon="orders" label="En proceso" value={count("active")} href="/ordenes?estado=active" />
        <StatCard icon="alert" label="Retrasadas" value={count("late")} href="/ordenes?estado=late" />
        <StatCard icon="products" label="Terminados (und)" value={String(units)} href="/terminados" />
      </div>
      {low.length > 0 && (
        <Card className="space-y-4">
          <h2 className="font-display text-xl">Stock bajo</h2>
          {low.map((item) => (
            <StockMeter key={item.name} {...item} />
          ))}
          <div className="flex justify-end">
            <Link href="/inventario" className={buttonClass("secondary")}>
              Ir al inventario <Icon name="arrow" className="size-4" />
            </Link>
          </div>
        </Card>
      )}
      <WorkloadChart />
      <section className="space-y-3">
        <h2 className="font-display text-xl">Órdenes abiertas</h2>
        <OrderTable orders={orders.filter((order) => order.status !== "done")} onOpen={(order) => router.push(`/ordenes/${order.code}`)} />
      </section>
    </div>
  );
}
