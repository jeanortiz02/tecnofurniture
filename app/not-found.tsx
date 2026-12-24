import type { Metadata } from "next";
import Link from "next/link";
import { ErrorScreen } from "@/components/error-screen";
import { buttonClass } from "@/components/ui/button";

export const metadata: Metadata = { title: "Página no encontrada | TecnoFurniture" };

export default function NotFound() {
  return (
    <ErrorScreen code="404" title="Esta página no existe" description="Revisa la dirección o vuelve al panel.">
      <Link href="/" className={buttonClass()}>
        Ir al panel
      </Link>
    </ErrorScreen>
  );
}
