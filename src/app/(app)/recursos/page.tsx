import type { Metadata } from "next";
import { ResourcesView } from "@/features/resources/components/resources-view";

export const metadata: Metadata = { title: "Recursos | TecnoFurniture" };

export default function Page() {
  return <ResourcesView />;
}
