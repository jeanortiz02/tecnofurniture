"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { RequirePermission } from "@/features/auth/components/require-permission";
import { formatDate } from "@/features/workshop/data";
import { reportTypes, type Report } from "@/features/workshop/state";
import { useWorkshop } from "@/features/workshop/store";
import { PageHeader } from "@/shared/layout/page-header";
import { Button, buttonClass } from "@/shared/ui/button";
import { EmptyState } from "@/shared/ui/states";
import { toCsv } from "../csv";

export function ReportView() {
  return (
    <RequirePermission permission="reports.manage">
      <Detail />
    </RequirePermission>
  );
}

function download(report: Report) {
  const url = URL.createObjectURL(new Blob([toCsv([report.columns, ...report.rows])], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${report.id}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function Detail() {
  const { id } = useParams<{ id: string }>();
  const report = useWorkshop().reports.find((item) => item.id === id);
  const back = (
    <Link href="/reportes" className={buttonClass("ghost", "print:hidden")}>
      Volver a reportes
    </Link>
  );

  if (!report) {
    return <EmptyState title="Reporte no encontrado" description="Puede que se haya eliminado." action={back} />;
  }

  return (
    <>
      <PageHeader title={reportTypes[report.type]}>{back}</PageHeader>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-fg-muted">
          {report.id} · {formatDate(report.createdAt.slice(0, 10))} · {report.createdBy}
          {(report.from || report.to) && ` · Entregas ${report.from ? formatDate(report.from) : "…"} a ${report.to ? formatDate(report.to) : "…"}`}
        </p>
        <div className="flex gap-3 print:hidden">
          <Button variant="secondary" onClick={() => window.print()}>
            Imprimir
          </Button>
          <Button onClick={() => download(report)}>Descargar CSV</Button>
        </div>
      </div>
      {report.rows.length === 0 ? (
        <EmptyState title="Sin datos" description="No había registros al generar este reporte." />
      ) : (
        <div className="overflow-x-auto border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">{reportTypes[report.type]}</caption>
            <thead className="bg-espresso text-xs text-on-ink print:bg-none print:text-fg">
              <tr>
                {report.columns.map((column) => (
                  <th key={column} scope="col" className="px-4 py-3">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {report.rows.map((row, i) => (
                <tr key={i} className="even:bg-bg">
                  {row.map((value, j) => (
                    <td key={j} className="px-4 py-3">
                      {value || "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
