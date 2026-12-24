/* Datos de ejemplo para las maquetas. Se reemplazan al conectar datos reales. */

export const statuses = {
  pending: { label: "Pendiente", tone: "neutral" },
  active: { label: "En proceso", tone: "info" },
  done: { label: "Terminada", tone: "success" },
  late: { label: "Retrasada", tone: "danger" },
} as const;

export type Status = keyof typeof statuses;

export type Order = {
  code: string;
  product: string;
  quantity: number;
  due: string; // aaaa-mm-dd
  status: Status;
};

export const sampleOrders: Order[] = [
  { code: "OP-0142", product: "Mesa de comedor", quantity: 4, due: "2027-01-08", status: "active" },
  { code: "OP-0141", product: "Silla de oficina", quantity: 12, due: "2027-01-05", status: "pending" },
  { code: "OP-0139", product: "Armario", quantity: 2, due: "2026-12-18", status: "late" },
  { code: "OP-0137", product: "Cama", quantity: 3, due: "2026-12-15", status: "done" },
];

export const sampleStock = [
  { name: "Madera de pino", quantity: 120, minimum: 50, capacity: 200, unit: "tablas" },
  { name: "Barniz", quantity: 8, minimum: 10, capacity: 60, unit: "L" },
  { name: "Herrajes", quantity: 340, minimum: 100, capacity: 500, unit: "und" },
];

export const products = ["Mesa de comedor", "Silla de oficina", "Armario", "Cama"];
export const people = ["Ana Peralta", "Luis Gómez", "María Santos"];
export const machines = ["Sierra de mesa", "Cepilladora", "Lijadora"];

export const formatDate = (iso: string) => iso.split("-").reverse().join("/");

export const units = [
  { value: "und", label: "Unidades (und)" },
  { value: "tablas", label: "Tablas" },
  { value: "L", label: "Litros (L)" },
  { value: "kg", label: "Kilos (kg)" },
  { value: "m", label: "Metros (m)" },
];
