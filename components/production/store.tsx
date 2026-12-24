"use client";

import { createContext, useContext, useState } from "react";
import { useToast } from "@/components/ui/toast";
import { machines as sampleMachines, people as samplePeople, sampleOrders, sampleStock, type Order, type Status } from "./data";

type Material = (typeof sampleStock)[number];
type Finished = { code: string; product: string; quantity: number };
type Assignment = { code: string; person: string; machine: string };
export type ResourceKind = "person" | "machine";

/* Estado compartido entre pantallas. Vive en memoria: al recargar vuelve a los datos de ejemplo.
   Al conectar la base de datos, solo cambia este archivo. */
function useWorkshopState() {
  const [orders, setOrders] = useState<Order[]>(sampleOrders);
  const [stock, setStock] = useState(sampleStock);
  const [finished, setFinished] = useState<Finished[]>([{ code: "OP-0130", product: "Silla de oficina", quantity: 8 }]);
  const [assignments, setAssignments] = useState<Assignment[]>([{ code: "OP-0142", person: "Luis Gómez", machine: "Sierra de mesa" }]);
  const [planned, setPlanned] = useState<Record<string, string>>({ "OP-0142": "2027-01-06" });
  // Un código no se reutiliza aunque se elimine su orden.
  const [lastCode, setLastCode] = useState(() => Math.max(...sampleOrders.map((order) => Number(order.code.slice(3)))));
  const [resources, setResources] = useState<Record<ResourceKind, string[]>>({ person: samplePeople, machine: sampleMachines });
  const { show, toast } = useToast();

  return {
    orders,
    stock,
    people: resources.person,
    machines: resources.machine,
    finished,
    planned,
    // Una orden terminada libera a su persona y su máquina.
    assignments: assignments.filter((item) => orders.some((order) => order.code === item.code && order.status !== "done")),
    show,
    toast,
    addOrder(product: string, quantity: number, due: string) {
      const code = `OP-${String(lastCode + 1).padStart(4, "0")}`;
      setLastCode(lastCode + 1);
      setOrders([{ code, product, quantity, due, status: "pending" }, ...orders]);
      return code;
    },
    setStatus(code: string, status: Status) {
      setOrders(orders.map((order) => (order.code === code ? { ...order, status } : order)));
    },
    updateOrder(code: string, changes: Pick<Order, "product" | "quantity" | "due">) {
      setOrders(orders.map((order) => (order.code === code ? { ...order, ...changes } : order)));
    },
    // Sale también del calendario y libera sus recursos. Lo ya ingresado al inventario se queda.
    removeOrder(code: string) {
      setOrders(orders.filter((order) => order.code !== code));
      setPlanned(Object.fromEntries(Object.entries(planned).filter(([key]) => key !== code)));
      setAssignments(assignments.filter((item) => item.code !== code));
    },
    unschedule(code: string) {
      setPlanned(Object.fromEntries(Object.entries(planned).filter(([key]) => key !== code)));
    },
    schedule(code: string, date: string) {
      setPlanned({ ...planned, [code]: date });
    },
    addMaterial(material: Material) {
      setStock([...stock, material]);
    },
    updateMaterial(name: string, material: Material) {
      setStock(stock.map((item) => (item.name === name ? material : item)));
    },
    removeMaterial(name: string) {
      setStock(stock.filter((item) => item.name !== name));
    },
    addStock(name: string, amount: number) {
      setStock(stock.map((item) => (item.name === name ? { ...item, quantity: item.quantity + amount } : item)));
    },
    receive(entry: Finished) {
      setFinished([entry, ...finished]);
    },
    updateFinished(code: string, quantity: number) {
      setFinished(finished.map((item) => (item.code === code ? { ...item, quantity } : item)));
    },
    removeFinished(code: string) {
      setFinished(finished.filter((item) => item.code !== code));
    },
    // Una persona solo puede estar en una asignación: su nombre la identifica.
    updateAssignment(person: string, entry: Assignment) {
      setAssignments(assignments.map((item) => (item.person === person ? entry : item)));
    },
    removeAssignment(person: string) {
      setAssignments(assignments.filter((item) => item.person !== person));
    },
    addResource(kind: ResourceKind, name: string) {
      setResources({ ...resources, [kind]: [...resources[kind], name] });
    },
    // El cambio de nombre llega también a sus asignaciones.
    renameResource(kind: ResourceKind, name: string, next: string) {
      setResources({ ...resources, [kind]: resources[kind].map((item) => (item === name ? next : item)) });
      setAssignments(assignments.map((item) => (item[kind] === name ? { ...item, [kind]: next } : item)));
    },
    // Su asignación se borra con él, así que la otra parte queda libre.
    removeResource(kind: ResourceKind, name: string) {
      setResources({ ...resources, [kind]: resources[kind].filter((item) => item !== name) });
      setAssignments(assignments.filter((item) => item[kind] !== name));
    },
    assign(entry: Assignment) {
      setAssignments([...assignments, entry]);
    },
  };
}

const WorkshopContext = createContext<ReturnType<typeof useWorkshopState> | null>(null);

export function WorkshopProvider({ children }: { children: React.ReactNode }) {
  const value = useWorkshopState();
  return (
    <WorkshopContext value={value}>
      {children}
      {value.toast}
    </WorkshopContext>
  );
}

export function useWorkshop() {
  const value = useContext(WorkshopContext);
  if (!value) throw new Error("Falta <WorkshopProvider>.");
  return value;
}
