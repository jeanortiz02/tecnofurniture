"use client";

import { useWorkshop } from "@/features/workshop/store";
import { ConfirmDialog } from "@/shared/ui/dialog";

/** Confirma que una orden terminada vuelva a «En proceso». Con `code` vacío está cerrado. */
export function ReopenDialog({ code, onClose }: { code: string; onClose: () => void }) {
  const { finished, setStatus, show } = useWorkshop();
  const stored = finished.find((item) => item.code === code);

  return (
    <ConfirmDialog
      open={code !== ""}
      title={`¿Deshacer ${code} como terminada?`}
      description={
        stored
          ? `Vuelve a «En proceso» y sus ${stored.quantity} und salen del inventario de terminados.`
          : "Vuelve a «En proceso». Tendrás que asignar de nuevo persona y máquina."
      }
      confirmLabel="Sí, deshacer"
      onClose={onClose}
      onConfirm={() => {
        show(`${code} vuelve a En proceso`);
        setStatus(code, "active");
      }}
    />
  );
}
