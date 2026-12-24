"use client";

import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { useMaterialForm } from "./material-form";
import { useWorkshop } from "@/features/workshop/store";

export function NewMaterial({ onSaved, onClose }: { onSaved: (message: string) => void; onClose: () => void }) {
  const { addMaterial } = useWorkshop();
  const { fields, valid, material } = useMaterialForm();

  return (
    <Card>
      <form
        noValidate
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!valid) return;
          addMaterial(material);
          onSaved(`${material.name} agregado`);
        }}
      >
        <h2 className="font-display text-xl">Nuevo material</h2>
        {fields}
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={!valid}>
            Guardar material
          </Button>
        </div>
      </form>
    </Card>
  );
}
