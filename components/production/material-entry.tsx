"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { NumberField, SelectField } from "@/components/ui/field";
import { StockMeter } from "@/components/ui/stock-meter";

const initialStock = [
  { name: "Madera de pino", quantity: 120, minimum: 50, capacity: 200, unit: "tablas" },
  { name: "Barniz", quantity: 8, minimum: 10, capacity: 60, unit: "L" },
  { name: "Herrajes", quantity: 340, minimum: 100, capacity: 500, unit: "und" },
];

/** Historia 4: material → cantidad → guardar. */
export function MaterialEntry({ onSaved }: { onSaved: (message: string) => void }) {
  const [stock, setStock] = useState(initialStock);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");

  const material = stock.find((item) => item.name === name);
  const amount = Number(quantity);
  const valid = Number.isInteger(amount) && amount > 0;

  return (
    <Card className="space-y-5">
      <form
        noValidate
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!material || !valid) return;
          setStock(stock.map((item) => (item === material ? { ...item, quantity: item.quantity + amount } : item)));
          onSaved(`Entraron ${amount} ${material.unit} de ${material.name}`);
          setQuantity("");
        }}
      >
        <SelectField
          id="material"
          label="Material"
          value={name}
          onChange={(e) => setName(e.target.value)}
          options={stock.map((item) => ({ value: item.name, label: item.name }))}
        />
        <NumberField
          id="material-quantity"
          label="Cantidad que entra"
          unit={material?.unit ?? "und"}
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          error={quantity !== "" && !valid ? "Escribe un número entero mayor que cero." : undefined}
        />
        <Button type="submit" disabled={!material || !valid}>
          Guardar entrada
        </Button>
      </form>
      <div className="space-y-4 border-t border-line pt-5">
        {stock.map((item) => (
          <StockMeter key={item.name} {...item} />
        ))}
      </div>
    </Card>
  );
}
