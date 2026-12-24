import type { Metadata } from "next";
import { NewOrderView } from "./view";

export const metadata: Metadata = { title: "Nueva orden | TecnoFurniture" };

export default function Page() {
  return <NewOrderView />;
}
