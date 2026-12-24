"use client";

import { useState } from "react";
import { PageHeader } from "@/shared/layout/page-header";
import { EditFinished } from "@/features/finished/components/edit-finished";
import { FinishedProduct } from "@/features/finished/components/finished-product";
import { useWorkshop } from "@/features/workshop/store";
import { Card } from "@/shared/ui/card";
import { ConfirmDialog } from "@/shared/ui/dialog";
import { RowActions } from "@/shared/ui/row-actions";

export function FinishedView() {
  const { orders, finished, removeFinished, show, can } = useWorkshop();
  const manage = can("inventory.manage");
  const [editing, setEditing] = useState("");
  const [deleting, setDeleting] = useState("");

  return (
    <>
      <PageHeader title="Terminados" />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-2 font-display text-xl">En inventario</h2>
          {finished.length === 0 && <p className="text-sm text-fg-muted">Aún no hay productos en inventario.</p>}
          <ul className="divide-y divide-line">
            {finished.map((item) => (
              <li key={item.code} className="flex items-center gap-3 py-3 text-sm">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{item.product}</span>
                  <span className="block font-mono text-xs text-fg-muted">{item.code}</span>
                </span>
                <span className="tabular-nums">{item.quantity} und</span>
                {manage && <RowActions name={item.code} onEdit={() => setEditing(item.code)} onDelete={() => setDeleting(item.code)} />}
              </li>
            ))}
          </ul>
        </Card>
        {manage && (
        <section className="space-y-3">
          <h2 className="font-display text-xl">Ingresar producto</h2>
          <FinishedProduct orders={orders} onSaved={show} />
        </section>
        )}
      </div>
      {editing && <EditFinished code={editing} onClose={() => setEditing("")} />}
      <ConfirmDialog
        open={deleting !== ""}
        danger
        title={`¿Eliminar ${deleting} del inventario?`}
        description="Si su orden sigue terminada, podrás ingresarla de nuevo."
        confirmLabel="Sí, eliminar"
        onClose={() => setDeleting("")}
        onConfirm={() => {
          removeFinished(deleting);
          show(`${deleting} eliminado`);
        }}
      />
    </>
  );
}
