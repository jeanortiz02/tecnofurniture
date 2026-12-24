"use client";

import Link from "next/link";
import { Icon } from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import { OrderTable } from "@/components/production/order-table";
import { useWorkshop } from "@/components/production/store";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { StockMeter } from "@/components/ui/stock-meter";

export function Dashboard() {
  const { orders, stock, finished } = useWorkshop();
  const count = (status: string) => String(orders.filter((order) => order.status === status).length);
  const units = finished.reduce((total, item) => total + item.quantity, 0);
  const low = stock.filter((item) => item.quantity <= item.minimum);

  return (
    <div className="space-y-6">
      <PageHeader title="Hoy en el taller">
        <Link href="/ordenes/nueva" className={buttonClass()}>
          Nueva orden <Icon name="plus" className="size-4" />
        </Link>
      </PageHeader>
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard featured icon="orders" label="En proceso" value={count("active")} />
        <StatCard icon="alert" label="Retrasadas" value={count("late")} />
        <StatCard icon="products" label="Terminados (und)" value={String(units)} />
      </div>
      {low.length > 0 && (
        <Card className="space-y-4">
          <h2 className="font-display text-xl">Stock bajo</h2>
          {low.map((item) => (
            <StockMeter key={item.name} {...item} />
          ))}
          <Link href="/inventario" className={buttonClass("ghost")}>
            Ir al inventario
          </Link>
        </Card>
      )}
      <section className="space-y-3">
        <h2 className="font-display text-xl">Órdenes abiertas</h2>
        <OrderTable orders={orders.filter((order) => order.status !== "done")} />
      </section>
    </div>
  );
}
