"use client";

import { useEffect, useRef, useState } from "react";
import { MIN_PASSWORD } from "@/features/auth/options";
import { roles, type Role } from "@/features/auth/permissions";
import { Button } from "@/shared/ui/button";
import { SelectField, TextField } from "@/shared/ui/field";
import { createUser, updateUser } from "../actions";
import type { ManagedUser } from "../list";

type Props = { user?: ManagedUser; onClose: () => void; onDone: (users: ManagedUser[], message: string) => void };

/* No usa FormDialog: espera la respuesta del servidor y muestra su error sin cerrarse. */
export function UserDialog({ user, onClose, onDone }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>(user?.role ?? "operario");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const passwordOk = password.length >= MIN_PASSWORD || (Boolean(user) && password === "");
  const valid = passwordOk && (Boolean(user) || (name.trim() !== "" && email.trim() !== ""));

  return (
    <dialog
      ref={ref}
      aria-label={user ? `Editar ${user.name}` : "Nuevo usuario"}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-[min(28rem,calc(100%-2rem))] border border-line bg-surface bg-sand p-6 text-fg shadow-lift backdrop:bg-ink/60"
    >
      <form
        method="post"
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          if (!valid || busy) return;
          setBusy(true);
          setError("");
          const result = user ? await updateUser({ id: user.id, role, password: password || undefined }) : await createUser({ name, email, password, role });
          setBusy(false);
          if (result.ok) onDone(result.users, user ? "Usuario actualizado" : "Usuario creado");
          else setError(result.error);
        }}
      >
        <h2 className="font-display text-2xl">{user ? `Editar ${user.name}` : "Nuevo usuario"}</h2>
        {!user && (
          <>
            <TextField id="user-name" label="Nombre" autoFocus maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
            <TextField id="user-email" label="Correo" type="email" autoComplete="off" maxLength={100} value={email} onChange={(e) => setEmail(e.target.value)} />
          </>
        )}
        <SelectField
          id="user-role"
          label="Rol"
          value={role}
          onChange={(e) => setRole(e.target.value as Role)}
          options={Object.entries(roles).map(([value, label]) => ({ value, label }))}
        />
        <TextField
          id="user-password"
          label={user ? "Nueva contraseña (opcional)" : "Contraseña inicial"}
          type="password"
          autoComplete="new-password"
          maxLength={128}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={password !== "" && !passwordOk ? `Mínimo ${MIN_PASSWORD} caracteres.` : undefined}
        />
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={!valid || busy}>
            {user ? "Guardar cambios" : "Crear usuario"}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
