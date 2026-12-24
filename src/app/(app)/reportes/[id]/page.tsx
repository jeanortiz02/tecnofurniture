import type { Metadata } from "next";
import { ReportView } from "@/features/reports/components/report-view";

export const metadata: Metadata = { title: "Reporte | TecnoFurniture" };

export default function Page() {
  return <ReportView />;
}
