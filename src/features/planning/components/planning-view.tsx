"use client";

import { useState } from "react";
import { PageHeader } from "@/shared/layout/page-header";
import { formatDate, statuses } from "@/features/workshop/data";
import { EditSchedule } from "@/features/planning/components/edit-schedule";
import { ScheduleCalendar } from "@/features/planning/components/schedule-calendar";
import { useWorkshop } from "@/features/workshop/store";
import { ConfirmDialog } from "@/shared/ui/dialog";
import { RowActions } from "@/shared/ui/row-actions";
import { StatusBadge } from "@/shared/ui/status-badge";
import { EmptyState } from "@/shared/ui/states";

const month = new Intl.DateTimeFormat("es", { month: "short" });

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
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl">Programadas</h2>
              <span className="bg-primary px-2.5 py-1 text-xs font-semibold text-on-primary tabular-nums">{agenda.length}</span>
            </div>
            <ul className="space-y-2">
              {agenda.map(([code, date]) => {
                const order = orders.find((item) => item.code === code);
                return (
                  <li key={code} className="flex items-stretch border border-line bg-surface bg-sand text-sm shadow-soft transition-shadow duration-300 hover:shadow-lift">
                    <p className="flex w-16 shrink-0 flex-col items-center justify-center bg-espresso py-3 text-on-ink">
                      <span className="sr-only">{formatDate(date)}</span>
                      <span aria-hidden className="font-display text-2xl leading-none tabular-nums">
                        {date.slice(8)}
                      </span>
                      <span aria-hidden className="text-[11px] uppercase text-caramel">
                        {month.format(new Date(`${date}T12:00:00`))}
                      </span>
                    </p>
                    <div className="flex min-w-0 flex-1 items-center gap-2 py-2 pl-3 pr-1">
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="truncate font-semibold">{order?.product}</p>
                        <p className="font-mono text-xs text-fg-muted">
                          {code}
                          {order && ` · ${order.quantity} und`}
                        </p>
                        {order && <StatusBadge tone={statuses[order.status].tone}>{statuses[order.status].label}</StatusBadge>}
                      </div>
                      {manage && <RowActions stacked name={`la fecha de ${code}`} onEdit={() => setEditing(code)} onDelete={() => setDeleting(code)} />}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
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
