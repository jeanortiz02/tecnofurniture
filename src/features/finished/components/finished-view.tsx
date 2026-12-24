"use client";

import { useState } from "react";
import { PageHeader } from "@/shared/layout/page-header";
import { EditFinished } from "@/features/finished/components/edit-finished";
import { FinishedProduct } from "@/features/finished/components/finished-product";
import { ReopenDialog } from "@/features/orders/components/reopen-dialog";
import { Icon } from "@/shared/icons";
import { useWorkshop } from "@/features/workshop/store";
import { Card } from "@/shared/ui/card";
import { ConfirmDialog } from "@/shared/ui/dialog";
import { RowActions } from "@/shared/ui/row-actions";

export function FinishedView() {
  const { orders, finished, removeFinished, show, can } = useWorkshop();
  const manage = can("inventory.manage");
  const [editing, setEditing] = useState("");
  const [deleting, setDeleting] = useState("");
  const [reopening, setReopening] = useState("");
  const reopenable = (code: string) => can("orders.status") && orders.some((order) => order.code === code && order.status === "done");

  return (
    <>
      <PageHeader title="Terminados" />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-2 font-display text-xl">En inventario</h2>
          {finished.length === 0 && <p className="text-sm text-fg-muted">Aún no hay productos en inventario.</p>}
          <ul className="divide-y divide-line">
            {finished.map((item) => (
              <li key={item.code} className="flex items-center gap-3 py-3 text-sm transition-colors duration-300 hover:bg-accent-soft/60">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{item.product}</span>
                  <span className="block font-mono text-xs text-fg-muted">{item.code}</span>
                </span>
                <span className="tabular-nums">{item.quantity} und</span>
                {reopenable(item.code) && (
                  <button
                    type="button"
                    aria-label={`Deshacer ${item.code} como terminada`}
                    title="Deshacer terminada"
                    onClick={() => setReopening(item.code)}
                    className="grid size-10 shrink-0 place-items-center text-accent transition-colors duration-300 hover:bg-accent-soft"
                  >
                    <Icon name="undo" className="size-4" />
                  </button>
                )}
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
      <ReopenDialog code={reopening} onClose={() => setReopening("")} />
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
