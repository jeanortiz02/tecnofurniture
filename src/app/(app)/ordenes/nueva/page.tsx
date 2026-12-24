import type { Metadata } from "next";
import { NewOrderView } from "@/features/orders/components/new-order-view";

export const metadata: Metadata = { title: "Nueva orden | TecnoFurniture" };

export default function Page() {
  return <NewOrderView />;
}
