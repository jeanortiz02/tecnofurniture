"use client";

import { useState } from "react";
import { NumberField, SelectField, TextField } from "@/shared/ui/field";
import { FormDialog } from "@/shared/ui/form-dialog";
import { products, type Order } from "@/features/workshop/data";
import { useWorkshop } from "@/features/workshop/store";

type Props = { onClose: () => void };

const positive = (value: string) => Number.isInteger(Number(value)) && Number(value) > 0;
const asOptions = (values: string[]) => values.map((value) => ({ value, label: value }));

export function EditOrder({ order, onClose }: Props & { order: Order }) {
  const { updateOrder, show } = useWorkshop();
  const [product, setProduct] = useState(order.product);
  const [quantity, setQuantity] = useState(String(order.quantity));
  const [due, setDue] = useState(order.due);

  return (
    <FormDialog
      title={`Editar ${order.code}`}
      valid={positive(quantity) && due !== ""}
      onClose={onClose}
      onSave={() => {
        updateOrder(order.code, { product, quantity: Number(quantity), due });
        show(`${order.code} actualizada`);
      }}
    >
      <SelectField id="edit-order-product" label="Producto" options={asOptions(products)} value={product} onChange={(e) => setProduct(e.target.value)} />
      <NumberField
        id="edit-order-quantity"
        label="Cantidad"
        unit="und"
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
        error={positive(quantity) ? undefined : "Escribe un número entero mayor que cero."}
      />
      <TextField id="edit-order-due" label="Entrega" type="date" value={due} onChange={(e) => setDue(e.target.value)} />
    </FormDialog>
  );
}
