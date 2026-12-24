"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { formatDate, statuses, type Status } from "@/features/workshop/data";
import { useWorkshop } from "@/features/workshop/store";
import { Icon } from "@/shared/icons";
import { EmptyState } from "@/shared/ui/states";

/* Cada barra va del día programado al día de entrega. Las fechas se calculan en UTC para no saltar días. */

const DAY = 86_400_000;
const parse = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const toIso = (time: number) => new Date(time).toISOString().slice(0, 10);
const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("es", { ...options, timeZone: "UTC" });
const monthTitle = format({ month: "long", year: "numeric" });
const shortDay = format({ day: "numeric", month: "short" });
const weekday = format({ weekday: "narrow" });

const bars: Record<Status, string> = {
  pending: "bg-neutral text-on-ink",
  active: "bg-walnut text-on-ink",
  done: "bg-success text-on-ink",
  late: "bg-danger text-on-ink",
};

const never = () => () => {};
const localToday = () => {
  const now = new Date();
  return toIso(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
};

type Scale = "week" | "month";

function range(anchor: string, scale: Scale) {
  const date = new Date(parse(anchor));
  if (scale === "week") {
    const start = date.getTime() - ((date.getUTCDay() + 6) % 7) * DAY; // lunes
    return { start, length: 7, title: `${shortDay.format(start)} – ${shortDay.format(start + 6 * DAY)}` };
  }
  const start = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1);
  const length = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  return { start, length, title: monthTitle.format(start) };
}

export function ScheduleTimeline() {
  const { orders, planned, assignments } = useWorkshop();
  const today = useSyncExternalStore(never, localToday, () => "");
  const [scale, setScale] = useState<Scale>("week");
  const [anchor, setAnchor] = useState("");
  const { start, length, title } = range(anchor || today || "2027-01-01", scale);
  const end = start + (length - 1) * DAY;
  const days = Array.from({ length }, (_, i) => start + i * DAY);

  const move = (step: number) => {
    const date = new Date(start);
    setAnchor(toIso(scale === "week" ? start + step * 7 * DAY : Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + step, 1)));
  };

  const rows = orders
    .filter((order) => planned[order.code])
    .map((order) => {
      // Si se programó después de la entrega, la barra cubre el retraso.
      const [from, to] = [parse(planned[order.code]), parse(order.due)].sort((a, b) => a - b);
      return { order, from, to, overdue: parse(planned[order.code]) > parse(order.due) };
    })
    .filter((row) => row.to >= start && row.from <= end)
    .sort((a, b) => a.from - b.from);

  const columns = { gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))` };
  const width = scale === "week" ? "min-w-[36rem]" : "min-w-[46rem]"; // el mes entero cabe en un portátil
  const arrow = "grid size-10 place-items-center border border-on-ink/20 transition-colors duration-300 hover:bg-on-ink hover:text-ink";

  return (
    <div className="border border-accent/30 bg-surface bg-sand shadow-lift">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-espresso p-4 text-on-ink">
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Anterior" onClick={() => move(-1)} className={arrow}>
            <Icon name="back" className="size-4" />
          </button>
          <p aria-live="polite" className="min-w-40 text-center font-display text-xl first-letter:uppercase">
            {title}
          </p>
          <button type="button" aria-label="Siguiente" onClick={() => move(1)} className={arrow}>
            <Icon name="arrow" className="size-4" />
          </button>
          <button type="button" onClick={() => setAnchor("")} className="border border-on-ink/20 px-3 py-2 text-xs font-semibold transition-colors duration-300 hover:bg-on-ink hover:text-ink">
            Hoy
          </button>
        </div>
        <div role="group" aria-label="Escala" className="flex border border-on-ink/20">
          {(
            [
              ["week", "Semana"],
              ["month", "Mes"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={scale === value}
              onClick={() => setScale(value)}
              className="px-4 py-2 text-xs font-semibold transition-colors duration-300 aria-pressed:bg-on-ink aria-pressed:text-ink"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="p-4">
          <EmptyState title="Nada en este periodo" description="Muévete a otra semana o mes, o programa una orden." />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className={width}>
            <div className="grid grid-cols-[9rem_1fr] bg-walnut text-on-ink sm:grid-cols-[13rem_1fr]">
              <span className="sticky left-0 z-10 bg-ink px-3 py-2 text-xs font-semibold">Orden</span>
              <div className="grid text-center" style={columns}>
                {days.map((day) => (
                  <span key={day} className={`py-1 text-[10px] leading-4 tabular-nums ${toIso(day) === today ? "bg-caramel font-semibold text-ink" : ""}`}>
                    <span aria-hidden className="block uppercase">
                      {weekday.format(day)}
                    </span>
                    {new Date(day).getUTCDate()}
                  </span>
                ))}
              </div>
            </div>
            <ul className="divide-y divide-line">
              {rows.map(({ order, from, to, overdue }) => {
                const workers = assignments.filter((item) => item.code === order.code).map((item) => item.person);
                const first = Math.max(0, Math.round((from - start) / DAY));
                const last = Math.min(length - 1, Math.round((to - start) / DAY));
                const status: Status = overdue ? "late" : order.status;
                return (
                  <li key={order.code} className="grid grid-cols-[9rem_1fr] items-stretch sm:grid-cols-[13rem_1fr]">
                    <p className="sticky left-0 z-10 min-w-0 border-r border-line bg-surface px-3 py-2 text-xs">
                      <span className="block truncate text-sm font-semibold">{order.product}</span>
                      <span className="block truncate text-fg-muted">
                        {order.code} · {workers.join(", ") || (order.status === "done" ? statuses.done.label : "Sin asignar")}
                      </span>
                    </p>
                    <div className="relative grid items-center py-2" style={columns}>
                      {days.map((day, i) => (
                        <span
                          key={day}
                          aria-hidden
                          style={{ gridColumn: i + 1, gridRow: 1 }}
                          className={`-my-2 h-[calc(100%+1rem)] border-r border-line/60 ${toIso(day) === today ? "bg-caramel/20" : ""}`}
                        />
                      ))}
                      <Link
                        href={`/ordenes/${order.code}`}
                        aria-label={`${order.code} ${order.product}: programada el ${formatDate(planned[order.code])}, entrega el ${formatDate(order.due)}, ${statuses[status].label}`}
                        title={`Programada ${formatDate(planned[order.code])} · Entrega ${formatDate(order.due)} · ${statuses[status].label}`}
                        style={{ gridColumn: `${first + 1} / ${last + 2}`, gridRow: 1 }}
                        className={`relative flex h-7 min-w-0 items-center px-2 text-[11px] font-semibold shadow-soft transition-all duration-300 ease-calm hover:-translate-y-0.5 hover:shadow-lift ${bars[status]}`}
                      >
                        {(last - first + 1) / length > 0.1 && <span className="truncate">{statuses[status].label}</span>}
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-4 py-3 text-xs text-fg-muted">
        <p className="mr-auto">Cada barra va del día programado al día de entrega.</p>
        {(Object.keys(bars) as Status[]).map((status) => (
          <span key={status} className="flex items-center gap-1.5">
            <span aria-hidden className={`size-3 ${bars[status]}`} />
            {statuses[status].label}
          </span>
        ))}
      </div>
    </div>
  );
}
