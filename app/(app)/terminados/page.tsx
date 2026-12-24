import type { Metadata } from "next";
import { FinishedView } from "./view";

export const metadata: Metadata = { title: "Terminados | TecnoFurniture" };

export default function Page() {
  return <FinishedView />;
}
