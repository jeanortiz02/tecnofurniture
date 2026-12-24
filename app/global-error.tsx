"use client";

import { ErrorScreen } from "@/components/error-screen";
import { Button } from "@/components/ui/button";
import { fontVariables } from "./fonts";
import "./globals.css";

/* Reemplaza al layout raíz cuando este falla: trae sus propios estilos y fuentes. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="es" className={`${fontVariables} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <title>Error | TecnoFurniture</title>
        <ErrorScreen code="500" title="La aplicación no respondió" description="Vuelve a intentarlo en un momento.">
          <Button icon="retry" onClick={retry}>
            Reintentar
          </Button>
        </ErrorScreen>
      </body>
    </html>
  );
}
