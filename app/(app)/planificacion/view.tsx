"use client";

import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { formatDate } from "@/components/production/data";
import { EditSchedule } from "@/components/production/edit-dialogs";
import { ScheduleCalendar } from "@/components/production/schedule-calendar";
import { useWorkshop } from "@/components/production/store";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import { RowActions } from "@/components/ui/row-actions";
import { EmptyState } from "@/components/ui/states";

export function PlanningView() {
  const { orders, planned, unschedule, show } = useWorkshop();
  const [editing, setEditing] = useState("");
  const [deleting, setDeleting] = useState("");
  const agenda = Object.entries(planned).sort(([, a], [, b]) => a.localeCompare(b));

  return (
    <>
      <PageHeader title="Planificación" />
      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <ScheduleCalendar orders={orders.filter((order) => order.status !== "done")} initialMonth="2027-01" onSaved={show} />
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
                  <RowActions name={`la fecha de ${code}`} onEdit={() => setEditing(code)} onDelete={() => setDeleting(code)} />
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
