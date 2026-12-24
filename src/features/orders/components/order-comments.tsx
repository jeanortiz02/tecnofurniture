"use client";

import { useState } from "react";
import { useWorkshop } from "@/features/workshop/store";
import { Icon } from "@/shared/icons";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { ConfirmDialog } from "@/shared/ui/dialog";

const MAX = 500;
const when = new Intl.DateTimeFormat("es-DO", { dateStyle: "short", timeStyle: "short", timeZone: "America/Santo_Domingo" });

export function OrderComments({ code }: { code: string }) {
  const { comments, addComment, removeComment, show, can } = useWorkshop();
  const [text, setText] = useState("");
  const [removing, setRemoving] = useState("");
  const own = comments.filter((item) => item.code === code);

  return (
    <Card className="space-y-4">
      <h2 className="font-display text-xl">Comentarios</h2>
      {own.length === 0 ? (
        <p className="text-sm text-fg-muted">Aún no hay comentarios.</p>
      ) : (
        <ul className="divide-y divide-line">
          {own.map((item) => (
            <li key={item.id} className="flex items-start gap-3 py-3">
              <div className="min-w-0 flex-1 text-sm">
                <p className="text-xs text-fg-muted">
                  <span className="font-semibold text-fg">{item.author}</span> · {when.format(new Date(item.createdAt))}
                </p>
                <p className="mt-1 break-words">{item.text}</p>
              </div>
              {can("orders.manage") && (
                <button
                  type="button"
                  aria-label={`Eliminar el comentario de ${item.author}`}
                  title="Eliminar"
                  onClick={() => setRemoving(item.id)}
                  className="grid size-10 shrink-0 place-items-center text-danger transition-colors duration-300 hover:bg-danger-soft"
                >
                  <Icon name="trash" className="size-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {can("orders.comment") && (
        <form
          className="space-y-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!text.trim()) return;
            addComment(code, text);
            setText("");
          }}
        >
          <label htmlFor="comment" className="block text-sm font-semibold">
            Nuevo comentario
          </label>
          <textarea
            id="comment"
            rows={3}
            maxLength={MAX}
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="w-full border border-line-strong bg-surface px-4 py-3 text-sm transition-colors duration-300 hover:border-fg focus:border-accent"
          />
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-fg-muted tabular-nums">
              {text.length}/{MAX}
            </span>
            <Button type="submit" disabled={!text.trim()}>
              Comentar
            </Button>
          </div>
        </form>
      )}
      <ConfirmDialog
        open={removing !== ""}
        danger
        title="¿Eliminar el comentario?"
        description="No se puede deshacer."
        confirmLabel="Sí, eliminar"
        onClose={() => setRemoving("")}
        onConfirm={() => {
          show("Comentario eliminado");
          removeComment(removing);
        }}
      />
    </Card>
  );
}
