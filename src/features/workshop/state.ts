import { can, type Role } from "../auth/permissions.ts";
import { machines, people, sampleOrders, sampleStock, type Order } from "./data.ts";

export type Material = (typeof sampleStock)[number];
export type Finished = { code: string; product: string; quantity: number };
export type Assignment = { code: string; person: string; machine: string };
export type Supplier = { id: string; name: string; contact: string; phone: string; email: string; supplies: string };
export type Comment = { id: string; code: string; author: string; text: string; createdAt: string };
export type ResourceKind = "person" | "machine";

export const reportTypes = {
  production: "Producción",
  inventory: "Inventario",
  finished: "Productos terminados",
  suppliers: "Proveedores",
} as const;
export type ReportType = keyof typeof reportTypes;

/** El de producción es solo del supervisor. */
export const reportAllowed = (role: Role, type: ReportType) =>
  can(role, "reports.manage") && (type !== "production" || role === "supervisor");

export type Report = {
  id: string;
  type: ReportType;
  from: string;
  to: string;
  createdAt: string;
  createdBy: string;
  columns: string[];
  rows: string[][];
};

export type WorkshopState = {
  orders: Order[];
  stock: Material[];
  finished: Finished[];
  assignments: Assignment[];
  planned: Record<string, string>;
  people: string[];
  machines: string[];
  suppliers: Supplier[];
  reports: Report[];
  comments: Comment[];
  lastComment: number;
  lastOrder: number;
  lastSupplier: number;
  lastReport: number;
};

export function initialState(): WorkshopState {
  return {
    orders: sampleOrders,
    stock: sampleStock,
    finished: [{ code: "OP-0130", product: "Silla de oficina", quantity: 8 }],
    assignments: [{ code: "OP-0142", person: "Luis Gómez", machine: "Sierra de mesa" }],
    planned: { "OP-0142": "2027-01-06" },
    people,
    machines,
    suppliers: [],
    reports: [],
    comments: [],
    lastComment: 0,
    lastOrder: Math.max(...sampleOrders.map((order) => Number(order.code.slice(3)))),
    lastSupplier: 0,
    lastReport: 0,
  };
}

/** Lo que cada rol puede recibir: lo que no le toca ni siquiera sale del servidor. */
export function visibleState(state: WorkshopState, role: Role): WorkshopState {
  return {
    ...state,
    suppliers: can(role, "suppliers.manage") ? state.suppliers : [],
    reports: state.reports.filter((report) => reportAllowed(role, report.type)),
  };
}
