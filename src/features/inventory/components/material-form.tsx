"use client";

import { useId, useState } from "react";
import { NumberField, SelectField, TextField } from "@/components/ui/field";
import { useWorkshop } from "./store";

const units = [
  { value: "und", label: "Unidades (und)" },
  { value: "tablas", label: "Tablas" },
  { value: "L", label: "Litros (L)" },
  { value: "kg", label: "Kilos (kg)" },
  { value: "m", label: "Metros (m)" },
];

const whole = (value: string) => value !== "" && Number.isInteger(Number(value)) && Number(value) >= 0;

type Initial = { name: string; unit: string; quantity: number; minimum: number };

/** Campos y validación de un material, para crearlo o editarlo. */
export function useMaterialForm(initial?: Initial) {
  const { stock } = useWorkshop();
  const id = useId();
  const [name, setName] = useState(initial?.name ?? "");
  const [unit, setUnit] = useState(initial?.unit ?? "");
  const [quantity, setQuantity] = useState(initial ? String(initial.quantity) : "");
  const [minimum, setMinimum] = useState(initial ? String(initial.minimum) : "");

  const clean = name.trim();
  const repeated = stock.some((item) => item.name !== initial?.name && item.name.toLowerCase() === clean.toLowerCase());
  const valid = clean !== "" && !repeated && unit !== "" && whole(quantity) && whole(minimum);
  const numberError = (value: string) => (value !== "" && !whole(value) ? "Escribe un número entero, desde cero." : undefined);

  const material = {
    name: clean,
    unit,
    quantity: Number(quantity),
    minimum: Number(minimum),
    // La barra se llena al doble del mínimo (o con lo que haya, si es más).
    capacity: Math.max(Number(quantity), Number(minimum) * 2, 1),
  };

  const fields = (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField
        id={`${id}-name`}
        label="Nombre"
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={repeated ? "Ya existe un material con ese nombre." : undefined}
      />
      <SelectField id={`${id}-unit`} label="Unidad" options={units} value={unit} onChange={(e) => setUnit(e.target.value)} />
      <NumberField
        id={`${id}-quantity`}
        label="Cantidad actual"
        unit={unit || "—"}
        min={0}
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
        error={numberError(quantity)}
      />
      <NumberField
        id={`${id}-minimum`}
        label="Avisar cuando queden"
        unit={unit || "—"}
        min={0}
        value={minimum}
        onChange={(e) => setMinimum(e.target.value)}
        error={numberError(minimum)}
      />
    </div>
  );

  return { fields, valid, material };
}
