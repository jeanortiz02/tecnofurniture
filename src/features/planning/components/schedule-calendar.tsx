"use client";

import { useState } from "react";
import { Icon } from "@/shared/icons";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { SelectField } from "@/shared/ui/field";
import { formatDate, type Order } from "@/features/workshop/data";
import { useWorkshop } from "@/features/workshop/store";

const weekdays = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"];
const monthName = new Intl.DateTimeFormat("es", { month: "long", year: "numeric" });
const pad = (n: number) => String(n).padStart(2, "0");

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

  const year = month.getFullYear();
  const index = month.getMonth();
  const days = new Date(year, index + 1, 0).getDate();
  const offset = (month.getDay() + 6) % 7; // la semana empieza el lunes
  const move = (step: number) => setMonth(new Date(year, index + step, 1));

  return (
    <Card className="space-y-5">
      <SelectField
        id="schedule-order"
        label="Orden"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        options={orders.map((order) => ({ value: order.code, label: `${order.code} · ${order.product}` }))}
      />
      <div>
        <div className="flex items-center justify-between">
          <Button variant="ghost" aria-label="Mes anterior" onClick={() => move(-1)}>
            <Icon name="back" className="size-4" />
          </Button>
          <p aria-live="polite" className="font-display text-xl first-letter:uppercase">
            {monthName.format(month)}
          </p>
          <Button variant="ghost" aria-label="Mes siguiente" onClick={() => move(1)}>
            <Icon name="arrow" className="size-4" />
          </Button>
        </div>
        <div className="mt-3 grid grid-cols-7 gap-1 text-center">
          {weekdays.map((day) => (
            <span key={day} aria-hidden className="py-1 text-xs text-fg-muted">
              {day}
            </span>
          ))}
          {Array.from({ length: days }, (_, i) => {
            const iso = `${year}-${pad(index + 1)}-${pad(i + 1)}`;
            const count = Object.values(planned).filter((value) => value === iso).length;
            const selected = iso === date;
            return (
              <button
                key={iso}
                type="button"
                aria-pressed={selected}
                aria-label={`${formatDate(iso)}${count ? `, ${count} programada${count > 1 ? "s" : ""}` : ""}`}
                onClick={() => setDate(iso)}
                style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
                className={`flex h-11 flex-col items-center justify-center text-sm tabular-nums transition-colors duration-300 ${
                  selected ? "bg-primary text-on-primary" : "border border-line hover:bg-accent-soft"
                }`}
              >
                {i + 1}
                {count > 0 && <span aria-hidden className="size-1.5 bg-caramel" />}
              </button>
            );
          })}
        </div>
      </div>
      <Button
        disabled={!code || !date}
        onClick={() => {
          schedule(code, date);
          onSaved(`${code} programada el ${formatDate(date)}`);
          setCode("");
          setDate("");
        }}
      >
        {date ? `Programar el ${formatDate(date)}` : "Programar"}
      </Button>
    </Card>
  );
}
