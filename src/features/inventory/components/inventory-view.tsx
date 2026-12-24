"use client";

import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { EditMaterial } from "@/components/production/edit-dialogs";
import { MaterialEntry } from "@/components/production/material-entry";
import { NewMaterial } from "@/components/production/new-material";
import { useWorkshop } from "@/components/production/store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import { RowActions } from "@/components/ui/row-actions";
import { StockMeter } from "@/components/ui/stock-meter";

export function InventoryView() {
  const { stock, removeMaterial, show } = useWorkshop();
  const [editing, setEditing] = useState("");
  const [deleting, setDeleting] = useState("");
  const [creating, setCreating] = useState(false);

  return (
    <>
      <PageHeader title="Inventario">
        {!creating && (
          <Button icon="plus" onClick={() => setCreating(true)}>
            Nuevo material
          </Button>
        )}
      </PageHeader>
      {creating && (
        <div className="mb-6">
          <NewMaterial
            onClose={() => setCreating(false)}
            onSaved={(message) => {
              show(message);
              setCreating(false);
            }}
          />
        </div>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card className="space-y-5">
          <h2 className="font-display text-xl">Materiales</h2>
          {stock.length === 0 && <p className="text-sm text-fg-muted">No hay materiales. Crea el primero con «Nuevo material».</p>}
          {stock.map((item) => (
            <div key={item.name} className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <StockMeter {...item} />
              </div>
              <RowActions name={item.name} onEdit={() => setEditing(item.name)} onDelete={() => setDeleting(item.name)} />
            </div>
          ))}
        </Card>
        <section className="space-y-3">
          <h2 className="font-display text-xl">Entrada de material</h2>
          <MaterialEntry onSaved={show} />
        </section>
      </div>
      {editing && <EditMaterial name={editing} onClose={() => setEditing("")} />}
      <ConfirmDialog
        open={deleting !== ""}
        danger
        title={`¿Eliminar ${deleting}?`}
        description="Se quita del inventario. No se puede deshacer."
        confirmLabel="Sí, eliminar"
        onClose={() => setDeleting("")}
        onConfirm={() => {
          removeMaterial(deleting);
          show(`${deleting} eliminado`);
        }}
      />
    </>
  );
}
