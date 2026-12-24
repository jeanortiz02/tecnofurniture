"use client";

import { useState } from "react";
import { useWorkshop } from "@/features/workshop/store";
import { TextField } from "@/shared/ui/field";
import { FormDialog } from "@/shared/ui/form-dialog";

const fields = [
  { key: "name", label: "Nombre", type: "text", max: 60 },
  { key: "supplies", label: "Qué suministra", type: "text", max: 120 },
  { key: "contact", label: "Persona de contacto (opcional)", type: "text", max: 60 },
  { key: "phone", label: "Teléfono (opcional)", type: "tel", max: 25 },
  { key: "email", label: "Correo (opcional)", type: "email", max: 100 },
] as const;

export function SupplierDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const { suppliers, addSupplier, updateSupplier, show } = useWorkshop();
  const current = suppliers.find((item) => item.id === id);
  const [values, setValues] = useState({
    name: current?.name ?? "",
    supplies: current?.supplies ?? "",
    contact: current?.contact ?? "",
    phone: current?.phone ?? "",
    email: current?.email ?? "",
  });

  return (
    <FormDialog
      title={current ? "Editar proveedor" : "Nuevo proveedor"}
      submitLabel={current ? "Guardar cambios" : "Agregar"}
      valid={values.name.trim() !== "" && values.supplies.trim() !== ""}
      onClose={onClose}
      onSave={() => {
        show(current ? "Proveedor actualizado" : "Proveedor agregado");
        if (current) updateSupplier(current.id, values);
        else addSupplier(values);
      }}
    >
      {fields.map((field, i) => (
        <TextField
          key={field.key}
          id={`supplier-${field.key}`}
          label={field.label}
          type={field.type}
          maxLength={field.max}
          autoFocus={i === 0}
          value={values[field.key]}
          onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
        />
      ))}
    </FormDialog>
  );
}
