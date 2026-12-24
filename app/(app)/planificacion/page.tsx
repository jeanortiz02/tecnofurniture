import type { Metadata } from "next";
import { PlanningView } from "./view";

export const metadata: Metadata = { title: "Planificación | TecnoFurniture" };

export default function Page() {
  return <PlanningView />;
}
