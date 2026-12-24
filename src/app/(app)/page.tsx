import type { Metadata } from "next";
import { Dashboard } from "@/features/dashboard/components/dashboard";

export const metadata: Metadata = { title: "Panel | TecnoFurniture" };

export default function Page() {
  return <Dashboard />;
}
