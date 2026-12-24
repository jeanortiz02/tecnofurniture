import type { Metadata } from "next";
import { OrderView } from "@/features/orders/components/order-view";

export const metadata: Metadata = { title: "Detalle de orden | TecnoFurniture" };

export default function Page() {
  return <OrderView />;
}
