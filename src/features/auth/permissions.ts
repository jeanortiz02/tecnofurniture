/** Única tabla de quién puede hacer qué. La usan el servidor (para exigirlo) y la interfaz (para mostrarlo). */
export const roles = { supervisor: "Supervisor", operario: "Operario", almacen: "Encargado de almacén" } as const;
export type Role = keyof typeof roles;

const grants = {
  "orders.manage": ["supervisor"],
  "orders.status": ["supervisor", "operario"],
  "orders.comment": ["supervisor", "operario", "almacen"],
  "planning.manage": ["supervisor"],
  "resources.manage": ["supervisor"],
  "inventory.manage": ["supervisor", "almacen"],
  "suppliers.manage": ["supervisor", "almacen"],
  "reports.manage": ["supervisor", "almacen"],
  "users.manage": ["supervisor"],
  "audit.view": ["supervisor"],
} satisfies Record<string, Role[]>;

export type Permission = keyof typeof grants;

export const isRole = (value: unknown): value is Role => typeof value === "string" && Object.hasOwn(roles, value);
export const can = (role: Role, permission: Permission) => (grants[permission] as Role[]).includes(role);
