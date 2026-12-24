"use client";

import { useState } from "react";
import { Icon } from "@/shared/icons";
import { PageHeader } from "@/shared/layout/page-header";
import { AssignmentDialog, ResourceDialog } from "@/features/resources/components/resource-dialogs";
import { useWorkshop, type ResourceKind } from "@/features/workshop/store";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { ConfirmDialog } from "@/shared/ui/dialog";
import { RowActions } from "@/shared/ui/row-actions";
import { EmptyState } from "@/shared/ui/states";
import { StatusBadge } from "@/shared/ui/status-badge";

const initials = (name: string) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("");

export function ResourcesView() {
  const { orders, assignments, people, machines, removeAssignment, removeResource, show, can } = useWorkshop();
  const manage = can("resources.manage");
  // null: cerrado; "": asignación nueva; un nombre: editar la de esa persona.
  const [form, setForm] = useState<string | null>(null);
  const [deleting, setDeleting] = useState("");
  const [resource, setResource] = useState<{ kind: ResourceKind; name: string } | null>(null);
  const [removing, setRemoving] = useState<{ kind: ResourceKind; name: string } | null>(null);
  const removingBusy = removing && assignments.find((item) => item[removing.kind] === removing.name);

  const groups = [
    { title: "Personal", names: people, key: "person" },
    { title: "Máquinas", names: machines, key: "machine" },
  ] as const;

  const newButton = manage && (
    <Button icon="plus" onClick={() => setForm("")}>
      Asignar a orden
    </Button>
  );

  return (
    <>
      <PageHeader title="Recursos">{newButton}</PageHeader>
      <div className="space-y-10">
        <section className="space-y-3">
          <h2 className="font-display text-xl">En el taller ahora</h2>
          {assignments.length === 0 ? (
            <EmptyState title="Nadie asignado" description="Asigna una persona y una máquina a una orden." />
          ) : (
            <ul className="grid gap-3 lg:grid-cols-2">
              {assignments.map((item) => (
                <li key={item.person} className="border border-line bg-surface bg-sand shadow-soft">
                  <div className="flex items-center justify-between gap-3 bg-walnut py-2 pl-5 pr-2 text-on-ink [&_button]:text-on-ink [&_button:hover]:bg-on-ink/15">
                    <p className="min-w-0">
                      <span className="block font-display text-lg leading-6">{orders.find((order) => order.code === item.code)?.product}</span>
                      <span className="block font-mono text-xs text-on-ink/80">{item.code}</span>
                    </p>
                    {manage && <RowActions name={`la asignación de ${item.person}`} onEdit={() => setForm(item.person)} onDelete={() => setDeleting(item.person)} />}
                  </div>
                  <dl className="grid grid-cols-2 divide-x divide-line border-t border-line text-sm">
                    {[
                      ["Persona", item.person],
                      ["Máquina", item.machine],
                    ].map(([term, value]) => (
                      <div key={term} className="px-5 py-3">
                        <dt className="text-xs text-fg-muted">{term}</dt>
                        <dd className="font-semibold">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-2">
          {groups.map((group) => {
            const rows = group.names
              .map((name) => ({ name, busy: assignments.find((item) => item[group.key] === name) }))
              // Primero lo libre: es lo que se busca al asignar.
              .sort((a, b) => Number(Boolean(a.busy)) - Number(Boolean(b.busy)));
            const free = rows.filter((row) => !row.busy).length;
            return (
              <section key={group.key} className="space-y-3">
                <div className="flex items-center gap-3">
                  <h2 className="font-display text-xl">{group.title}</h2>
                  <p className="mr-auto text-xs text-fg-muted">
                    {free} de {rows.length} libres
                  </p>
                  {manage && (
                  <Button variant="ghost" aria-label={`Agregar ${group.key === "person" ? "persona" : "máquina"}`} onClick={() => setResource({ kind: group.key, name: "" })}>
                    <Icon name="plus" className="size-4" /> Agregar
                  </Button>
                  )}
                </div>
                <Card className="py-1!">
                  {rows.length === 0 && <p className="py-3 text-sm text-fg-muted">La lista está vacía. Usa «Agregar».</p>}
                  <ul className="divide-y divide-line">
                    {rows.map(({ name, busy }) => (
                      <li key={name} className="flex items-center gap-3 py-3 text-sm transition-colors duration-300 hover:bg-accent-soft/60">
                        <span aria-hidden className="grid size-10 shrink-0 place-items-center bg-accent-soft text-xs font-semibold text-accent">
                          {group.key === "person" ? initials(name) : <Icon name="machine" />}
                        </span>
                        <span className="min-w-0 flex-1 font-semibold">{name}</span>
                        <StatusBadge tone={busy ? "info" : "success"}>{busy ? busy.code : "Libre"}</StatusBadge>
                        {manage && <RowActions name={name} onEdit={() => setResource({ kind: group.key, name })} onDelete={() => setRemoving({ kind: group.key, name })} />}
                      </li>
                    ))}
                  </ul>
                </Card>
              </section>
            );
          })}
        </div>
      </div>
      {form !== null && <AssignmentDialog person={form} onClose={() => setForm(null)} />}
      {resource && <ResourceDialog {...resource} onClose={() => setResource(null)} />}
      <ConfirmDialog
        open={removing !== null}
        danger
        title={`¿Eliminar ${removing?.name}?`}
        description={
          removingBusy
            ? `Está en ${removingBusy.code}: esa asignación también se borra. No se puede deshacer.`
            : "Se quita de la lista. No se puede deshacer."
        }
        confirmLabel="Sí, eliminar"
        onClose={() => setRemoving(null)}
        onConfirm={() => {
          if (!removing) return;
          removeResource(removing.kind, removing.name);
          show(`${removing.name} eliminado`);
        }}
      />
      <ConfirmDialog
        open={deleting !== ""}
        danger
        title={`¿Eliminar la asignación de ${deleting}?`}
        description="La persona y su máquina quedarán libres."
        confirmLabel="Sí, eliminar"
        onClose={() => setDeleting("")}
        onConfirm={() => {
          removeAssignment(deleting);
          show("Asignación eliminada");
        }}
      />
    </>
  );
}
