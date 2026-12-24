"use client";

import { useState } from "react";
import { RequirePermission } from "@/features/auth/components/require-permission";
import { useWorkshop } from "@/features/workshop/store";
import { PageHeader } from "@/shared/layout/page-header";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/dialog";
import { TextField } from "@/shared/ui/field";
import { RowActions } from "@/shared/ui/row-actions";
import { EmptyState } from "@/shared/ui/states";
import { SupplierDialog } from "./supplier-dialog";

export function SuppliersView() {
  return (
    <RequirePermission permission="suppliers.manage">
      <Suppliers />
    </RequirePermission>
  );
}

function Suppliers() {
  const { suppliers, removeSupplier, show } = useWorkshop();
  const [query, setQuery] = useState("");
  // null: cerrado; "": nuevo; un id: editar.
  const [form, setForm] = useState<string | null>(null);
  const [deleting, setDeleting] = useState("");
  const removing = suppliers.find((item) => item.id === deleting);
  const visible = suppliers.filter((item) => `${item.name} ${item.supplies}`.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <>
      <PageHeader title="Proveedores">
        <Button icon="plus" onClick={() => setForm("")}>
          Nuevo proveedor
        </Button>
      </PageHeader>
      <div className="space-y-4">
        {suppliers.length > 0 && <TextField id="supplier-search" label="Buscar" type="search" placeholder="Nombre o material" value={query} onChange={(e) => setQuery(e.target.value)} />}
        {visible.length === 0 ? (
          <EmptyState
            title={suppliers.length === 0 ? "Aún no hay proveedores" : "Sin resultados"}
            description={suppliers.length === 0 ? "Registra quién te suministra los materiales." : "Cambia la búsqueda."}
          />
        ) : (
          <ul className="grid gap-3 lg:grid-cols-2">
            {visible.map((item) => (
              <li key={item.id} className="min-w-0 border border-line bg-surface bg-sand shadow-soft">
                <div className="flex items-center justify-between gap-3 bg-walnut py-2 pl-5 pr-2 text-on-ink [&_button]:text-on-ink [&_button:hover]:bg-on-ink/15">
                  <p className="min-w-0 break-words">
                    <span className="block font-display text-lg leading-6">{item.name}</span>
                    <span className="block text-xs text-on-ink/80">{item.supplies}</span>
                  </p>
                  <RowActions name={item.name} onEdit={() => setForm(item.id)} onDelete={() => setDeleting(item.id)} />
                </div>
                <dl className="space-y-1 break-words border-t border-line px-5 py-3 text-sm">
                  {[
                    ["Contacto", item.contact],
                    ["Teléfono", item.phone],
                    ["Correo", item.email],
                  ].map(([term, value]) => (
                    <div key={term} className="flex gap-3">
                      <dt className="w-20 shrink-0 text-fg-muted">{term}</dt>
                      <dd className="min-w-0">{value || "—"}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
        )}
      </div>
      {form !== null && <SupplierDialog id={form} onClose={() => setForm(null)} />}
      <ConfirmDialog
        open={deleting !== ""}
        danger
        title={`¿Eliminar ${removing?.name ?? ""}?`}
        description="Se quita de tus proveedores. No se puede deshacer."
        confirmLabel="Sí, eliminar"
        onClose={() => setDeleting("")}
        onConfirm={() => {
          removeSupplier(deleting);
          show("Proveedor eliminado");
        }}
      />
    </>
  );
}
