"use client";

import { FormDialog } from "@/shared/ui/form-dialog";
import { useWorkshop } from "@/features/workshop/store";
import { useMaterialForm } from "./material-form";

type Props = { onClose: () => void };

export function EditMaterial({ name, onClose }: Props & { name: string }) {
  const { stock, updateMaterial, show } = useWorkshop();
  const { fields, valid, material } = useMaterialForm(stock.find((item) => item.name === name));

  return (
    <FormDialog
      title={`Editar ${name}`}
      valid={valid}
      onClose={onClose}
      onSave={() => {
        updateMaterial(name, material);
        show(`${material.name} actualizado`);
      }}
    >
      {fields}
    </FormDialog>
  );
}
