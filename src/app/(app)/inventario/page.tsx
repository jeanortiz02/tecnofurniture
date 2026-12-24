import type { Metadata } from "next";
import { InventoryView } from "@/features/inventory/components/inventory-view";

export const metadata: Metadata = { title: "Inventario | TecnoFurniture" };

export default function Page() {
  return <InventoryView />;
}
