import type { Metadata } from "next";
import { connection } from "next/server";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "TecnoFurniture",
  description: "Gestión y control de producción para Carpintería Los Pinos",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Cada página se genera por petición: así recibe el código de la política de scripts.
  await connection();
  return (
    <html
      lang="es"
      className={`${fontVariables} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
