"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { NumberField, SelectField } from "@/components/ui/field";
import { EmptyState } from "@/components/ui/states";
import type { Order } from "./data";
import { useWorkshop } from "./store";

/** Historia 5: orden terminada → confirmar cantidad. Cada orden entra una sola vez. */
export function FinishedProduct({ orders, onSaved }: { orders: Order[]; onSaved: (message: string) => void }) {
  const [code, setCode] = useState("");
  const [quantity, setQuantity] = useState("");
  const { finished, receive } = useWorkshop();

  const pending = orders.filter((order) => order.status === "done" && !finished.some((item) => item.code === order.code));
  const order = pending.find((item) => item.code === code);
  const amount = Number(quantity);
  const valid = order !== undefined && Number.isInteger(amount) && amount > 0 && amount <= order.quantity;

  if (pending.length === 0) {
    return <EmptyState title="Nada por ingresar" description="Aparecerá aquí cuando una orden quede terminada." />;
  }

  return (
    <Card>
      <form
        noValidate
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!order || !valid) return;
          receive({ code: order.code, product: order.product, quantity: amount });
          onSaved(`${amount} × ${order.product} en inventario`);
          setCode("");
          setQuantity("");
        }}
      >
        <SelectField
          id="finished-order"
          label="Orden terminada"
          value={order ? code : ""}
          onChange={(e) => {
            setCode(e.target.value);
            setQuantity(String(pending.find((item) => item.code === e.target.value)?.quantity ?? ""));
          }}
          options={pending.map((item) => ({ value: item.code, label: `${item.code} · ${item.product}` }))}
        />
        <NumberField
          id="finished-quantity"
          label="Cantidad terminada"
          unit="und"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          error={order && !valid ? `Escribe un número entre 1 y ${order.quantity}.` : undefined}
        />
        <Button type="submit" disabled={!valid}>
          Ingresar al inventario
        </Button>
      </form>
    </Card>
  );
}
