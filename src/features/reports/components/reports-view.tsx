"use client";

import Link from "next/link";
import { useState } from "react";
import { RequirePermission } from "@/features/auth/components/require-permission";
import { formatDate } from "@/features/workshop/data";
import { reportTypes } from "@/features/workshop/state";
import { useWorkshop } from "@/features/workshop/store";
import { Icon } from "@/shared/icons";
import { PageHeader } from "@/shared/layout/page-header";
import { buttonClass } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { ConfirmDialog } from "@/shared/ui/dialog";
import { EmptyState } from "@/shared/ui/states";

export function ReportsView() {
  return (
    <RequirePermission permission="reports.manage">
      <Reports />
    </RequirePermission>
  );
}

function Reports() {
  const { reports, removeReport, show } = useWorkshop();
  const [deleting, setDeleting] = useState("");

  return (
    <>
      <PageHeader title="Reportes">
        <Link href="/reportes/nuevo" className={buttonClass()}>
          Generar reporte <Icon name="plus" className="size-4" />
        </Link>
      </PageHeader>
      {reports.length === 0 ? (
        <EmptyState title="Aún no hay reportes" description="Genera el primero para verlo aquí." />
      ) : (
        <Card className="py-1!">
          <ul className="divide-y divide-line">
            {reports.map((report) => (
              <li key={report.id} className="flex items-center gap-3 py-3 transition-colors duration-300 hover:bg-accent-soft/60">
                <Link href={`/reportes/${report.id}`} className="group flex min-w-0 flex-1 items-center gap-4">
                  <span aria-hidden className="grid size-10 shrink-0 place-items-center bg-accent-soft text-accent">
                    <Icon name="report" />
                  </span>
                  <span className="min-w-0 text-sm">
                    <span className="block font-semibold underline-offset-4 group-hover:underline">{reportTypes[report.type]}</span>
                    <span className="block text-xs text-fg-muted">
                      {report.id} · {formatDate(report.createdAt.slice(0, 10))} · {report.createdBy}
                    </span>
                  </span>
                </Link>
                <button type="button" aria-label={`Eliminar ${report.id}`} title="Eliminar" onClick={() => setDeleting(report.id)} className="grid size-10 place-items-center text-danger hover:bg-danger-soft">
                  <Icon name="trash" className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <ConfirmDialog
        open={deleting !== ""}
        danger
        title={`¿Eliminar ${deleting}?`}
        description="No se puede deshacer."
        confirmLabel="Sí, eliminar"
        onClose={() => setDeleting("")}
        onConfirm={() => {
          removeReport(deleting);
          show("Reporte eliminado");
        }}
      />
    </>
  );
}
