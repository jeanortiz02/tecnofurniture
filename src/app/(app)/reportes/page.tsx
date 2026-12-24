import type { Metadata } from "next";
import { ReportsView } from "@/features/reports/components/reports-view";

export const metadata: Metadata = { title: "Reportes | TecnoFurniture" };

export default function Page() {
  return <ReportsView />;
}
