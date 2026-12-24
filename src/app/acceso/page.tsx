import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = { title: "Acceso | TecnoFurniture" };

export default function Page() {
  return <LoginForm />;
}
