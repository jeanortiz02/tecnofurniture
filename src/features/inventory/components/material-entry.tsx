"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { NumberField, SelectField } from "@/shared/ui/field";
import { useWorkshop } from "@/features/workshop/store";

/** Historia 4: material → cantidad → guardar. */
export function MaterialEntry({ onSaved }: { onSaved: (message: string) => void }) {
  const { stock, addStock } = useWorkshop();
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");

  const material = stock.find((item) => item.name === name);
  const amount = Number(quantity);
  const valid = Number.isInteger(amount) && amount > 0;

  return (
    <Card>
      <form
        noValidate
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!material || !valid) return;
          addStock(material.name, amount);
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
    </Card>
  );
}
