"use client";

import { useState, useSyncExternalStore } from "react";
import { formatDate, type Order } from "@/features/workshop/data";
import { useWorkshop } from "@/features/workshop/store";
import { Icon } from "@/shared/icons";
import { Button } from "@/shared/ui/button";
import { SelectField } from "@/shared/ui/field";

const weekdays = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"];
const monthName = new Intl.DateTimeFormat("es", { month: "long", year: "numeric" });
const pad = (n: number) => String(n).padStart(2, "0");
const toIso = (year: number, month: number, day: number) => `${year}-${pad(month + 1)}-${pad(day)}`;

const never = () => () => {};
const localToday = () => {
  const now = new Date();
  return toIso(now.getFullYear(), now.getMonth(), now.getDate());
};

/** Historia 1: elegir orden → fecha → confirmar. */
export function ScheduleCalendar({
  orders,
  initialMonth,
  onSaved,
}: {
  orders: Order[];
  initialMonth: string; // aaaa-mm
  onSaved: (message: string) => void;
}) {
  const [month, setMonth] = useState(() => {
    const [year, number] = initialMonth.split("-").map(Number);
    return new Date(year, number - 1, 1);
  });
  const [code, setCode] = useState("");
  const [date, setDate] = useState("");
  const { planned, schedule } = useWorkshop();
  // «Hoy» depende del reloj de quien mira: el servidor no lo marca.
  const today = useSyncExternalStore(never, localToday, () => "");

  const year = month.getFullYear();
  const index = month.getMonth();
  const days = new Date(year, index + 1, 0).getDate();
  const offset = (month.getDay() + 6) % 7; // la semana empieza el lunes
  const move = (step: number) => setMonth(new Date(year, index + step, 1));
  const inMonth = Object.values(planned).filter((value) => value.startsWith(toIso(year, index, 1).slice(0, 7))).length;
  const arrow = "grid size-10 place-items-center border border-on-ink/20 transition-colors duration-300 hover:bg-on-ink hover:text-ink";

  return (
    <div className="border border-accent/30 bg-surface shadow-lift">
      <div className="flex items-center justify-between gap-3 bg-espresso p-4 text-on-ink">
        <button type="button" aria-label="Mes anterior" onClick={() => move(-1)} className={arrow}>
          <Icon name="back" className="size-4" />
        </button>
        <div aria-live="polite" className="text-center">
          <p className="font-display text-2xl first-letter:uppercase">{monthName.format(month)}</p>
          <p className="text-xs text-caramel">
            {inMonth === 0 ? "Sin órdenes este mes" : `${inMonth} ${inMonth === 1 ? "orden programada" : "órdenes programadas"}`}
          </p>
        </div>
        <button type="button" aria-label="Mes siguiente" onClick={() => move(1)} className={arrow}>
          <Icon name="arrow" className="size-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 bg-walnut py-2 text-center">
        {weekdays.map((day) => (
          <span key={day} aria-hidden className="text-xs font-semibold text-on-ink">
            {day}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 p-2 sm:p-3">
        {Array.from({ length: days }, (_, i) => {
          const iso = toIso(year, index, i + 1);
          const codes = Object.keys(planned).filter((key) => planned[key] === iso);
          const selected = iso === date;
          const weekend = (offset + i) % 7 >= 5;
          return (
            <button
              key={iso}
              type="button"
              aria-pressed={selected}
              aria-current={iso === today ? "date" : undefined}
              aria-label={`${formatDate(iso)}${codes.length ? `, ${codes.join(", ")}` : ""}`}
              onClick={() => setDate(iso)}
              style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
              className={`flex h-16 min-w-0 flex-col items-center justify-center gap-1 border text-sm tabular-nums transition-all duration-300 ease-calm aria-[current=date]:outline-2 aria-[current=date]:-outline-offset-2 aria-[current=date]:outline-caramel ${
                selected
                  ? "border-primary bg-primary font-semibold text-on-primary shadow-soft"
                  : codes.length
                    ? "border-accent/50 bg-accent-soft font-semibold text-accent hover:border-accent"
                    : `border-line hover:border-accent hover:bg-accent-soft ${weekend ? "bg-surface-muted text-fg-muted" : "bg-surface"}`
              }`}
            >
              {i + 1}
              {codes.length > 0 && (
                <span aria-hidden className={`w-full truncate px-0.5 font-mono text-[10px] font-normal max-sm:hidden ${selected ? "" : "text-fg"}`}>
                  {codes.length === 1 ? codes[0] : `${codes.length} órdenes`}
                </span>
              )}
              {codes.length > 0 && <span aria-hidden className="size-1.5 bg-accent sm:hidden" />}
            </button>
          );
        })}
      </div>

      <div className="space-y-4 border-t border-accent/20 bg-accent-soft p-4">
        <SelectField
          id="schedule-order"
          label="Orden a programar"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          options={orders.map((order) => ({ value: order.code, label: `${order.code} · ${order.product}` }))}
        />
        <Button
          className="w-full"
          disabled={!code || !date}
          onClick={() => {
            schedule(code, date);
            onSaved(`${code} programada el ${formatDate(date)}`);
            setCode("");
            setDate("");
          }}
        >
          {!date ? "Elige un día" : !code ? "Elige una orden" : `Programar el ${formatDate(date)}`}
        </Button>
      </div>
    </div>
  );
}
