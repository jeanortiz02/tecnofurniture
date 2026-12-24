"use client";

import { statuses } from "@/features/workshop/data";
import { useWorkshop } from "@/features/workshop/store";
import { ConfirmDialog } from "@/shared/ui/dialog";

type ReopenDialogProps = { code: string; to?: "active" | "pending"; onClose: () => void };

/** Confirma que una orden deje de estar terminada. Con `code` vacío está cerrado. */
export function ReopenDialog({ code, to = "active", onClose }: ReopenDialogProps) {
  const { finished, setStatus, show } = useWorkshop();
  const stored = finished.find((item) => item.code === code);
  const label = statuses[to].label;

  return (
    <ConfirmDialog
      open={code !== ""}
      title={`¿Deshacer ${code} como terminada?`}
      description={
        stored
          ? `Vuelve a «${label}» y sus ${stored.quantity} und salen del inventario de terminados.`
          : `Vuelve a «${label}». Tendrás que asignar de nuevo persona y máquina.`
      }
      confirmLabel="Sí, deshacer"
      onClose={onClose}
      onConfirm={() => {
        show(`${code} vuelve a ${label}`);
        setStatus(code, to);
      }}
    />
  );
}
