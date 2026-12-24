"use client";

import { useEffect, useId, useRef } from "react";
import { Button } from "@/shared/ui/button";

type FormDialogProps = {
  title: string;
  valid: boolean;
  onSave: () => void;
  onClose: () => void;
  submitLabel?: string;
  children: React.ReactNode;
};

/** Formulario de edición en <dialog> nativo. Se monta solo mientras se edita. */
export function FormDialog({ title, valid, onSave, onClose, submitLabel = "Guardar cambios", children }: FormDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-[min(28rem,calc(100%-2rem))] border border-line bg-surface bg-sand p-6 text-fg shadow-lift backdrop:bg-ink/60"
    >
      <form
        noValidate
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!valid) return;
          onSave();
          onClose();
        }}
      >
        <h2 id={titleId} className="font-display text-2xl">
          {title}
        </h2>
        {children}
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={!valid}>
            {submitLabel}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
