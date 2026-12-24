import type { Metadata } from "next";
import { ResourcesView } from "./view";

export const metadata: Metadata = { title: "Recursos | TecnoFurniture" };

export default function Page() {
  return <ResourcesView />;
}
