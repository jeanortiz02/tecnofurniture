"use client";

import { useState } from "react";
import { NumberField } from "@/shared/ui/field";
import { FormDialog } from "@/shared/ui/form-dialog";
import { useWorkshop } from "@/features/workshop/store";

type Props = { onClose: () => void };

const positive = (value: string) => Number.isInteger(Number(value)) && Number(value) > 0;

export function EditFinished({ code, onClose }: Props & { code: string }) {
  const { finished, orders, updateFinished, show } = useWorkshop();
  const [quantity, setQuantity] = useState(() => String(finished.find((item) => item.code === code)?.quantity ?? ""));
  const limit = orders.find((order) => order.code === code)?.quantity ?? Infinity;
  const valid = positive(quantity) && Number(quantity) <= limit;

  return (
    <FormDialog
      title={`Editar ${code}`}
      valid={valid}
      onClose={onClose}
      onSave={() => {
        updateFinished(code, Number(quantity));
        show(`${code} actualizado`);
      }}
    >
      <NumberField
        id="edit-finished-quantity"
        label="Cantidad en inventario"
        unit="und"
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
        error={valid ? undefined : limit === Infinity ? "Escribe un número mayor que cero." : `Escribe un número entre 1 y ${limit}.`}
      />
    </FormDialog>
  );
}
