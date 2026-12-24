"use client";

import { useState } from "react";
import { roles } from "@/features/auth/permissions";
import { useWorkshop } from "@/features/workshop/store";
import { PageHeader } from "@/shared/layout/page-header";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { ConfirmDialog } from "@/shared/ui/dialog";
import { RowActions } from "@/shared/ui/row-actions";
import { StatusBadge } from "@/shared/ui/status-badge";
import { removeUser } from "../actions";
import type { ManagedUser } from "../list";
import { UserDialog } from "./user-dialog";

export function UsersView({ initial }: { initial: ManagedUser[] }) {
  const { show } = useWorkshop();
  const [users, setUsers] = useState(initial);
  // Si el servidor manda una lista nueva, sustituye a la que había.
  const [received, setReceived] = useState(initial);
  if (received !== initial) {
    setReceived(initial);
    setUsers(initial);
  }
  // null: cerrado; "": nuevo; un id: editar.
  const [form, setForm] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<ManagedUser | null>(null);

  return (
    <>
      <PageHeader title="Usuarios">
        <Button icon="plus" onClick={() => setForm("")}>
          Nuevo usuario
        </Button>
      </PageHeader>
      <Card className="py-1!">
        <ul className="divide-y divide-line">
          {users.map((user) => (
            <li key={user.id} className="flex flex-wrap items-center gap-3 py-3 text-sm transition-colors duration-300 hover:bg-accent-soft/60">
              <span className="min-w-0 flex-1 break-words">
                <span className="block font-semibold">{user.name}</span>
                <span className="block text-xs text-fg-muted">{user.email}</span>
              </span>
              <StatusBadge tone={user.role === "supervisor" ? "info" : "neutral"}>{roles[user.role]}</StatusBadge>
              {user.self ? <span className="w-20 text-center text-xs text-fg-muted">Tú</span> : <RowActions name={user.name} onEdit={() => setForm(user.id)} onDelete={() => setDeleting(user)} />}
            </li>
          ))}
        </ul>
      </Card>
      {form !== null && (
        <UserDialog
          user={users.find((user) => user.id === form)}
          onClose={() => setForm(null)}
          onDone={(next, message) => {
            setUsers(next);
            setForm(null);
            show(message);
          }}
        />
      )}
      <ConfirmDialog
        open={deleting !== null}
        danger
        title={`¿Eliminar a ${deleting?.name ?? ""}?`}
        description="Perderá el acceso de inmediato. No se puede deshacer."
        confirmLabel="Sí, eliminar"
        onClose={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return;
          const result = await removeUser(deleting.id);
          if (result.ok) setUsers(result.users);
          show(result.ok ? "Usuario eliminado" : result.error);
        }}
      />
    </>
  );
}
