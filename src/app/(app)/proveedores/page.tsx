import type { Metadata } from "next";
import { SuppliersView } from "@/features/suppliers/components/suppliers-view";

export const metadata: Metadata = { title: "Proveedores | TecnoFurniture" };

export default function Page() {
  return <SuppliersView />;
}
