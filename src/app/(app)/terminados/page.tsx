import type { Metadata } from "next";
import { FinishedView } from "@/features/finished/components/finished-view";

export const metadata: Metadata = { title: "Terminados | TecnoFurniture" };

export default function Page() {
  return <FinishedView />;
}
