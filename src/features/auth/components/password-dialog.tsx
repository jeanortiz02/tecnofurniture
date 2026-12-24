"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { TextField } from "@/shared/ui/field";
import { authClient } from "../client";
import { MIN_PASSWORD } from "../options";

/** Cambiar la contraseña propia; cierra las demás sesiones. */
export function PasswordDialog({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [currentPassword, setCurrent] = useState("");
  const [newPassword, setNext] = useState("");
  const [error, setError] = useState("");
  const valid = currentPassword !== "" && newPassword.length >= MIN_PASSWORD;

  return (
    <dialog
      ref={(node) => {
        if (node && !node.open) node.showModal();
      }}
      aria-label="Cambiar contraseña"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-[min(26rem,calc(100%-2rem))] border border-line bg-surface bg-sand p-6 text-fg shadow-lift backdrop:bg-ink/60"
    >
      <form
        method="post"
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          if (!valid) return;
          const result = await authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions: true }).catch(() => null);
          if (result && !result.error) onDone();
          else setError("No se pudo cambiar. Revisa tu contraseña actual.");
        }}
      >
        <h2 className="font-display text-2xl">Cambiar contraseña</h2>
        <TextField id="current-password" label="Contraseña actual" type="password" autoComplete="current-password" autoFocus value={currentPassword} onChange={(e) => setCurrent(e.target.value)} />
        <TextField
          id="new-password"
          label="Nueva contraseña"
          type="password"
          autoComplete="new-password"
          maxLength={128}
          value={newPassword}
          onChange={(e) => setNext(e.target.value)}
          error={newPassword !== "" && newPassword.length < MIN_PASSWORD ? `Mínimo ${MIN_PASSWORD} caracteres.` : undefined}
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
          <Button type="submit" disabled={!valid}>
            Cambiar
          </Button>
        </div>
      </form>
    </dialog>
  );
}
