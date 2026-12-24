import { can, type Permission, type Role } from "../auth/permissions.ts";
import { products, units, formatDate, statuses, type Status } from "./data.ts";
import { reportAllowed, reportTypes, type ReportType, type Supplier, type WorkshopState } from "./state.ts";

/* Todos los cambios pasan por aquí: permiso, validación y efecto.
   El servidor lo ejecuta como autoridad; el navegador, solo para responder al instante. */

export class CommandError extends Error {}

export type Actor = { role: Role; name: string; now: Date };
export type Command = { type: string; [key: string]: unknown };

function fail(message: string): never {
  throw new CommandError(message);
}

function text(value: unknown, label: string, max = 60, optional = false): string {
  if (typeof value !== "string") fail(`${label}: dato no válido.`);
  const clean = value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  if (!clean && !optional) fail(`${label} es obligatorio.`);
  if (clean.length > max) fail(`${label}: máximo ${max} caracteres.`);
  return clean;
}

function int(value: unknown, label: string, min = 1): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > 1_000_000) {
    fail(`${label}: escribe un número entero entre ${min} y 1000000.`);
  }
  return value;
}

function date(value: unknown): string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) fail("Fecha no válida.");
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) fail("Fecha no válida.");
  return value;
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[], label: string): T {
  if (!allowed.includes(value as T)) fail(`${label}: elige una opción válida.`);
  return value as T;
}

function room(list: unknown[], max: number) {
  if (list.length >= max) fail("Se alcanzó el máximo de registros.");
}

const same = (a: string, b: string) => a.toLocaleLowerCase("es") === b.toLocaleLowerCase("es");
const code = (prefix: string, n: number) => `${prefix}-${String(n).padStart(4, "0")}`;

function findOrder(state: WorkshopState, value: unknown) {
  return state.orders.find((order) => order.code === value) ?? fail("La orden ya no existe.");
}

function material(state: WorkshopState, value: unknown, previous?: string) {
  const data = (value ?? {}) as Record<string, unknown>;
  const name = text(data.name, "Nombre");
  if (state.stock.some((item) => item.name !== previous && same(item.name, name))) fail("Ya existe ese material.");
  const quantity = int(data.quantity, "Cantidad", 0);
  const minimum = int(data.minimum, "Mínimo", 0);
  const unit = oneOf(data.unit, units.map((u) => u.value), "Unidad");
  return { name, unit, quantity, minimum, capacity: Math.max(quantity, minimum * 2, 1) };
}

function supplier(value: unknown): Omit<Supplier, "id"> {
  const data = (value ?? {}) as Record<string, unknown>;
  const email = text(data.email, "Correo", 100, true);
  const phone = text(data.phone, "Teléfono", 25, true);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail("Correo no válido.");
  if (phone && !/^[+\d][\d\s()-]{6,}$/.test(phone)) fail("Teléfono no válido.");
  return {
    name: text(data.name, "Nombre"),
    contact: text(data.contact, "Contacto", 60, true),
    phone,
    email,
    supplies: text(data.supplies, "Suministra", 120),
  };
}

/** Las de órdenes terminadas ya no ocupan a nadie. */
const openAssignments = (state: WorkshopState) =>
  state.assignments.filter((item) => state.orders.some((o) => o.code === item.code && o.status !== "done"));

function assignment(state: WorkshopState, value: unknown, replacing?: string) {
  const data = (value ?? {}) as Record<string, unknown>;
  const order = findOrder(state, data.code);
  if (order.status === "done") fail("La orden ya está terminada.");
  const person = oneOf(data.person, state.people, "Persona");
  const machine = oneOf(data.machine, state.machines, "Máquina");
  const open = openAssignments(state).filter((item) => item.person !== replacing);
  if (open.some((item) => item.person === person || item.machine === machine)) fail("Ese recurso ya está ocupado.");
  return { code: order.code, person, machine };
}

function reportData(state: WorkshopState, type: ReportType, from: string, to: string) {
  if (type === "production") {
    const orders = state.orders.filter((order) => (!from || order.due >= from) && (!to || order.due <= to));
    return {
      columns: ["Orden", "Producto", "Cantidad", "Entrega", "Estado"],
      rows: orders.map((o) => [o.code, o.product, String(o.quantity), formatDate(o.due), statuses[o.status].label]),
    };
  }
  if (type === "inventory") {
    return {
      columns: ["Material", "Cantidad", "Unidad", "Mínimo", "Situación"],
      rows: state.stock.map((m) => [m.name, String(m.quantity), m.unit, String(m.minimum), m.quantity <= m.minimum ? "Stock bajo" : "Suficiente"]),
    };
  }
  if (type === "finished") {
    return { columns: ["Orden", "Producto", "Cantidad"], rows: state.finished.map((f) => [f.code, f.product, String(f.quantity)]) };
  }
  return {
    columns: ["Proveedor", "Suministra", "Contacto", "Teléfono", "Correo"],
    rows: state.suppliers.map((s) => [s.name, s.supplies, s.contact, s.phone, s.email]),
  };
}

type Handler = [Permission, (state: WorkshopState, command: Command, actor: Actor) => Partial<WorkshopState>];

const resourceList = { person: "people", machine: "machines" } as const;
const kindOf = (value: unknown) => oneOf(value, ["person", "machine"] as const, "Tipo");

const handlers: Record<string, Handler> = {
  "order.add": ["orders.manage", (s, c) => {
    room(s.orders, 2000);
    const order = {
      code: code("OP", s.lastOrder + 1),
      product: oneOf(c.product, products, "Producto"),
      quantity: int(c.quantity, "Cantidad"),
      due: date(c.due),
      status: "pending" as Status,
    };
    return { orders: [order, ...s.orders], lastOrder: s.lastOrder + 1 };
  }],
  "order.update": ["orders.manage", (s, c) => {
    const target = findOrder(s, c.code);
    const changes = { product: oneOf(c.product, products, "Producto"), quantity: int(c.quantity, "Cantidad"), due: date(c.due) };
    return { orders: s.orders.map((o) => (o === target ? { ...o, ...changes } : o)) };
  }],
  "order.status": ["orders.status", (s, c, actor) => {
    const target = findOrder(s, c.code);
    // «Retrasada» la decide la fecha, no una persona.
    const status = oneOf(c.status, ["pending", "active", "done"] as const, "Estado");
    const orders = s.orders.map((o) => (o === target ? { ...o, status } : o));
    if (target.status !== "done" || status === "done") return { orders };
    // Deshacer «Terminada»: también sale del inventario, y eso exige permiso sobre el inventario.
    if (s.finished.some((f) => f.code === target.code) && !can(actor.role, "inventory.manage")) {
      fail("Ya está en el inventario: pide a un supervisor que la deshaga.");
    }
    return {
      orders,
      finished: s.finished.filter((f) => f.code !== target.code),
      // Sus recursos pudieron asignarse a otra orden: hay que volver a asignarlos.
      assignments: s.assignments.filter((a) => a.code !== target.code),
    };
  }],
  "order.remove": ["orders.manage", (s, c) => {
    const target = findOrder(s, c.code);
    const planned = { ...s.planned };
    delete planned[target.code];
    return {
      orders: s.orders.filter((o) => o !== target),
      planned,
      assignments: s.assignments.filter((a) => a.code !== target.code),
      comments: s.comments.filter((item) => item.code !== target.code),
    };
  }],

  // El autor y la hora los pone el servidor, nunca el navegador.
  "comment.add": ["orders.comment", (s, c, actor) => {
    room(s.comments, 5000);
    const comment = {
      id: code("CM", s.lastComment + 1),
      code: findOrder(s, c.code).code,
      author: actor.name,
      text: text(c.text, "Comentario", 500),
      createdAt: actor.now.toISOString(),
    };
    return { comments: [...s.comments, comment], lastComment: s.lastComment + 1 };
  }],
  "comment.remove": ["orders.manage", (s, c) => ({ comments: s.comments.filter((item) => item.id !== c.id) })],

  "plan.set": ["planning.manage", (s, c) => ({ planned: { ...s.planned, [findOrder(s, c.code).code]: date(c.date) } })],
  "plan.remove": ["planning.manage", (s, c) => {
    const planned = { ...s.planned };
    delete planned[findOrder(s, c.code).code];
    return { planned };
  }],

  "material.add": ["inventory.manage", (s, c) => {
    room(s.stock, 500);
    return { stock: [...s.stock, material(s, c.material)] };
  }],
  "material.update": ["inventory.manage", (s, c) => {
    const target = s.stock.find((m) => m.name === c.name) ?? fail("El material ya no existe.");
    const next = material(s, c.material, target.name);
    return { stock: s.stock.map((m) => (m === target ? next : m)) };
  }],
  "material.remove": ["inventory.manage", (s, c) => ({ stock: s.stock.filter((m) => m.name !== c.name) })],
  "material.enter": ["inventory.manage", (s, c) => {
    const target = s.stock.find((m) => m.name === c.name) ?? fail("El material ya no existe.");
    const quantity = int(target.quantity + int(c.amount, "Cantidad"), "Total");
    return { stock: s.stock.map((m) => (m === target ? { ...m, quantity } : m)) };
  }],

  "finished.receive": ["inventory.manage", (s, c) => {
    const order = findOrder(s, c.code);
    if (order.status !== "done") fail("La orden aún no está terminada.");
    if (s.finished.some((f) => f.code === order.code)) fail("Esa orden ya se ingresó.");
    const quantity = int(c.quantity, "Cantidad");
    if (quantity > order.quantity) fail(`La orden es de ${order.quantity} unidades.`);
    return { finished: [{ code: order.code, product: order.product, quantity }, ...s.finished] };
  }],
  "finished.update": ["inventory.manage", (s, c) => {
    const target = s.finished.find((f) => f.code === c.code) ?? fail("El registro ya no existe.");
    const quantity = int(c.quantity, "Cantidad");
    const order = s.orders.find((o) => o.code === target.code);
    if (order && quantity > order.quantity) fail(`La orden es de ${order.quantity} unidades.`);
    return { finished: s.finished.map((f) => (f === target ? { ...f, quantity } : f)) };
  }],
  "finished.remove": ["inventory.manage", (s, c) => ({ finished: s.finished.filter((f) => f.code !== c.code) })],

  "resource.add": ["resources.manage", (s, c) => {
    const key = resourceList[kindOf(c.kind)];
    const name = text(c.name, "Nombre");
    room(s[key], 200);
    if (s[key].some((item) => same(item, name))) fail("Ese nombre ya existe.");
    return { [key]: [...s[key], name] };
  }],
  "resource.rename": ["resources.manage", (s, c) => {
    const kind = kindOf(c.kind);
    const key = resourceList[kind];
    const previous = oneOf(c.name, s[key], "Nombre");
    const next = text(c.next, "Nombre");
    if (s[key].some((item) => item !== previous && same(item, next))) fail("Ese nombre ya existe.");
    return {
      [key]: s[key].map((item) => (item === previous ? next : item)),
      assignments: s.assignments.map((a) => (a[kind] === previous ? { ...a, [kind]: next } : a)),
    };
  }],
  "resource.remove": ["resources.manage", (s, c) => {
    const kind = kindOf(c.kind);
    const key = resourceList[kind];
    return { [key]: s[key].filter((item) => item !== c.name), assignments: s.assignments.filter((a) => a[kind] !== c.name) };
  }],
  "assignment.add": ["resources.manage", (s, c) => ({ assignments: [...openAssignments(s), assignment(s, c.entry)] })],
  "assignment.update": ["resources.manage", (s, c) => {
    const target = s.assignments.find((a) => a.person === c.person) ?? fail("La asignación ya no existe.");
    const next = assignment(s, c.entry, target.person);
    return { assignments: openAssignments(s).map((a) => (a === target ? next : a)) };
  }],
  "assignment.remove": ["resources.manage", (s, c) => ({ assignments: s.assignments.filter((a) => a.person !== c.person) })],

  "supplier.add": ["suppliers.manage", (s, c) => {
    room(s.suppliers, 500);
    const next = supplier(c.supplier);
    if (s.suppliers.some((item) => same(item.name, next.name))) fail("Ese proveedor ya existe.");
    return { suppliers: [...s.suppliers, { id: code("PR", s.lastSupplier + 1), ...next }], lastSupplier: s.lastSupplier + 1 };
  }],
  "supplier.update": ["suppliers.manage", (s, c) => {
    const target = s.suppliers.find((item) => item.id === c.id) ?? fail("El proveedor ya no existe.");
    const next = supplier(c.supplier);
    if (s.suppliers.some((item) => item !== target && same(item.name, next.name))) fail("Ese proveedor ya existe.");
    return { suppliers: s.suppliers.map((item) => (item === target ? { id: target.id, ...next } : item)) };
  }],
  "supplier.remove": ["suppliers.manage", (s, c) => ({ suppliers: s.suppliers.filter((item) => item.id !== c.id) })],

  "report.generate": ["reports.manage", (s, c, actor) => {
    room(s.reports, 200);
    const type = oneOf(c.reportType, Object.keys(reportTypes) as ReportType[], "Reporte");
    if (!reportAllowed(actor.role, type)) fail("Tu rol no puede generar este reporte.");
    const from = type === "production" && c.from ? date(c.from) : "";
    const to = type === "production" && c.to ? date(c.to) : "";
    if (from && to && from > to) fail("La fecha inicial es posterior a la final.");
    const report = {
      id: code("RP", s.lastReport + 1), type, from, to,
      createdAt: actor.now.toISOString(), createdBy: actor.name,
      ...reportData(s, type, from, to),
    };
    return { reports: [report, ...s.reports], lastReport: s.lastReport + 1 };
  }],
  "report.remove": ["reports.manage", (s, c, actor) => ({
    reports: s.reports.filter((r) => r.id !== c.id || !reportAllowed(actor.role, r.type)),
  })],
};

export function applyCommand(state: WorkshopState, command: Command, actor: Actor): WorkshopState {
  // hasOwn: un tipo como «constructor» no debe encontrar nada.
  if (typeof command?.type !== "string" || !Object.hasOwn(handlers, command.type)) fail("Operación desconocida.");
  const [permission, run] = handlers[command.type];
  if (!can(actor.role, permission)) fail("No tienes permiso para hacer esto.");
  return { ...state, ...run(state, command, actor) };
}
