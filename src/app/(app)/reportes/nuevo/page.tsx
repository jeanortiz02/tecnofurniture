import type { Metadata } from "next";
import { GenerateReportView } from "@/features/reports/components/generate-report-view";

export const metadata: Metadata = { title: "Generar reporte | TecnoFurniture" };

export default function Page() {
  return <GenerateReportView />;
}
