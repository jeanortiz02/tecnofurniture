"use client";

import { useState } from "react";
import { PageHeader } from "@/shared/layout/page-header";
import { formatDate } from "@/features/workshop/data";
import { EditSchedule } from "@/features/planning/components/edit-schedule";
import { ScheduleCalendar } from "@/features/planning/components/schedule-calendar";
import { useWorkshop } from "@/features/workshop/store";
import { Card } from "@/shared/ui/card";
import { ConfirmDialog } from "@/shared/ui/dialog";
import { RowActions } from "@/shared/ui/row-actions";
import { EmptyState } from "@/shared/ui/states";

export function PlanningView() {
  const { orders, planned, unschedule, show, can } = useWorkshop();
  const manage = can("planning.manage");
  const [editing, setEditing] = useState("");
  const [deleting, setDeleting] = useState("");
  const agenda = Object.entries(planned).sort(([, a], [, b]) => a.localeCompare(b));

  return (
    <>
      <PageHeader title="Planificación" />
      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        {manage && <ScheduleCalendar orders={orders.filter((order) => order.status !== "done")} initialMonth="2027-01" onSaved={show} />}
        {agenda.length === 0 ? (
          <EmptyState title="Nada programado" description="Elige una orden y una fecha en el calendario." />
        ) : (
          <Card>
            <h2 className="mb-2 font-display text-xl">Programadas</h2>
            <ul className="divide-y divide-line">
              {agenda.map(([code, date]) => (
                <li key={code} className="flex items-center gap-3 py-3 text-sm">
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{orders.find((order) => order.code === code)?.product}</span>
                    <span className="block font-mono text-xs text-fg-muted">{code}</span>
                  </span>
                  <span className="tabular-nums">{formatDate(date)}</span>
                  {manage && <RowActions name={`la fecha de ${code}`} onEdit={() => setEditing(code)} onDelete={() => setDeleting(code)} />}
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
      {editing && <EditSchedule code={editing} onClose={() => setEditing("")} />}
      <ConfirmDialog
        open={deleting !== ""}
        danger
        title={`¿Quitar ${deleting} del calendario?`}
        description="La orden se conserva; solo pierde su fecha programada."
        confirmLabel="Sí, quitar"
        onClose={() => setDeleting("")}
        onConfirm={() => {
          unschedule(deleting);
          show(`${deleting} sin programar`);
        }}
      />
    </>
  );
}
