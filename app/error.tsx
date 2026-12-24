"use client";

import Link from "next/link";
import { ErrorScreen } from "@/components/error-screen";
import { Button, buttonClass } from "@/components/ui/button";

/* Fallos fuera de las pantallas de la app; esos los atiende app/(app)/error.tsx. */
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <ErrorScreen code="Ups" title="Algo salió mal" description="Inténtalo de nuevo. Si sigue fallando, vuelve al panel.">
      <Button icon="retry" onClick={retry}>
        Reintentar
      </Button>
      <Link href="/" className={buttonClass("secondary")}>
        Ir al panel
      </Link>
    </ErrorScreen>
  );
}
