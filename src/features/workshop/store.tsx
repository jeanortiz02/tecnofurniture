"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useEffectEvent, useRef, useState } from "react";
import { can, type Permission, type Role } from "@/features/auth/permissions";
import { useToast } from "@/shared/ui/toast";
import { execute, sync, type Result } from "./actions";
import { applyCommand, CommandError, type Command } from "./commands";
import type { Order, Status } from "./data";
import { initialState, type Material, type ReportType, type ResourceKind, type Supplier, type WorkshopState, type Assignment } from "./state";

export type { ResourceKind };
export type CurrentUser = { name: string; role: Role };

type ProviderProps = {
  children: React.ReactNode;
  initial?: WorkshopState;
  /** Número del último cambio incluido en `initial`. */
  version?: number;
  user?: CurrentUser;
  /** Sin esto los cambios no se guardan: es el caso del muestrario. */
  live?: boolean;
};

/** Cada cuánto se pregunta si alguien más cambió algo. */
const CHECK_EVERY = 10_000;
const demoUser: CurrentUser = { name: "Demostración", role: "supervisor" };

function useWorkshopState(initial: WorkshopState | undefined, user: CurrentUser, live: boolean, loaded: number) {
  const [state, setState] = useState(() => initial ?? initialState());
  const current = useRef(state);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const pending = useRef(0);
  const { show, toast } = useToast();
  const [busy, setBusy] = useState<"" | "Guardando…" | "Actualizando…">("");
  const [version, setVersion] = useState(loaded);
  const known = useRef(loaded);
  const checking = useRef(false);
  const router = useRouter();
  const pathname = usePathname();

  const seen = (next: number) => {
    known.current = next;
    setVersion(next);
  };

  const adopt = (next: WorkshopState) => {
    current.current = next;
    setState(next);
  };

  /* Sin caché: solo se vuelve a pedir todo cuando la base cambió. */
  async function check() {
    if (!live || checking.current || pending.current > 0 || document.hidden) return;
    checking.current = true;
    const result = await sync(known.current).catch(() => null);
    if (result?.expired) window.location.replace("/acceso");
    // Cambió su rol: se vuelve a cargar todo con los permisos nuevos.
    else if (result && result.role !== user.role) window.location.reload();
    else if (result?.changed && pending.current === 0) {
      setBusy("Actualizando…");
      seen(result.changed.version);
      adopt(result.changed.state);
      router.refresh();
      // Que dé tiempo a leer el aviso.
      setTimeout(() => setBusy(""), 900);
    }
    checking.current = false;
  }
  const onCheck = useEffectEvent(check);

  // Al entrar, al cambiar de pantalla, al volver a la pestaña y cada pocos segundos.
  useEffect(() => {
    onCheck();
  }, [pathname]);
  useEffect(() => {
    const run = () => onCheck();
    const timer = setInterval(run, CHECK_EVERY);
    window.addEventListener("focus", run);
    document.addEventListener("visibilitychange", run);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", run);
      document.removeEventListener("visibilitychange", run);
    };
  }, []);

  /* Responde al instante y luego el servidor confirma; su versión es la que vale. */
  function dispatch(command: Command): Promise<Result | null> {
    let next: WorkshopState;
    try {
      next = applyCommand(current.current, command, { role: user.role, name: user.name, now: new Date() });
    } catch (error) {
      const message = error instanceof CommandError ? error.message : "No se pudo completar.";
      setTimeout(() => show(message));
      return Promise.resolve(null);
    }
    adopt(next);
    if (!live) return Promise.resolve({ ok: true, state: next, version: 0 });

    pending.current += 1;
    setBusy("Guardando…");
    const result = queue.current.then(async () => {
      const response = await execute(command).catch(() => null);
      pending.current -= 1;
      if (pending.current === 0) setBusy("");
      if (response?.version !== undefined && pending.current === 0) seen(response.version);
      if (!response) show("Sin conexión: el cambio no se guardó. Recarga la página.");
      else {
        if (!response.ok) show(response.error);
        if (response.state && pending.current === 0) adopt(response.state);
      }
      return response;
    });
    queue.current = result;
    return result;
  }

  return {
    ...state,
    user,
    can: (permission: Permission) => can(user.role, permission),
    // Una orden terminada libera a su persona y su máquina.
    assignments: state.assignments.filter((item) => state.orders.some((order) => order.code === item.code && order.status !== "done")),
    show,
    toast,
    busy,
    version,
    addOrder(product: string, quantity: number, due: string) {
      const code = `OP-${String(current.current.lastOrder + 1).padStart(4, "0")}`;
      dispatch({ type: "order.add", product, quantity, due });
      return code;
    },
    setStatus: (code: string, status: Status) => void dispatch({ type: "order.status", code, status }),
    updateOrder: (code: string, changes: Pick<Order, "product" | "quantity" | "due">) => void dispatch({ type: "order.update", code, ...changes }),
    removeOrder: (code: string) => void dispatch({ type: "order.remove", code }),
    schedule: (code: string, date: string) => void dispatch({ type: "plan.set", code, date }),
    unschedule: (code: string) => void dispatch({ type: "plan.remove", code }),
    addMaterial: (material: Material) => void dispatch({ type: "material.add", material }),
    updateMaterial: (name: string, material: Material) => void dispatch({ type: "material.update", name, material }),
    removeMaterial: (name: string) => void dispatch({ type: "material.remove", name }),
    addStock: (name: string, amount: number) => void dispatch({ type: "material.enter", name, amount }),
    receive: (entry: { code: string; quantity: number }) => void dispatch({ type: "finished.receive", code: entry.code, quantity: entry.quantity }),
    updateFinished: (code: string, quantity: number) => void dispatch({ type: "finished.update", code, quantity }),
    removeFinished: (code: string) => void dispatch({ type: "finished.remove", code }),
    addResource: (kind: ResourceKind, name: string) => void dispatch({ type: "resource.add", kind, name }),
    renameResource: (kind: ResourceKind, name: string, next: string) => void dispatch({ type: "resource.rename", kind, name, next }),
    removeResource: (kind: ResourceKind, name: string) => void dispatch({ type: "resource.remove", kind, name }),
    assign: (entry: Assignment) => void dispatch({ type: "assignment.add", entry }),
    updateAssignment: (person: string, entry: Assignment) => void dispatch({ type: "assignment.update", person, entry }),
    removeAssignment: (person: string) => void dispatch({ type: "assignment.remove", person }),
    addSupplier: (supplier: Omit<Supplier, "id">) => void dispatch({ type: "supplier.add", supplier }),
    updateSupplier: (id: string, supplier: Omit<Supplier, "id">) => void dispatch({ type: "supplier.update", id, supplier }),
    removeSupplier: (id: string) => void dispatch({ type: "supplier.remove", id }),
    /** Devuelve el id que asignó el servidor. */
    async generateReport(reportType: ReportType, from: string, to: string) {
      const result = await dispatch({ type: "report.generate", reportType, from, to });
      return result?.ok ? result.state.reports[0]?.id : undefined;
    },
    addComment: (code: string, text: string) => void dispatch({ type: "comment.add", code, text }),
    removeComment: (id: string) => void dispatch({ type: "comment.remove", id }),
    removeReport: (id: string) => void dispatch({ type: "report.remove", id }),
  };
}

const WorkshopContext = createContext<ReturnType<typeof useWorkshopState> | null>(null);

export function WorkshopProvider({ children, initial, user = demoUser, live = false, version = 0 }: ProviderProps) {
  const value = useWorkshopState(initial, user, live, version);
  return (
    <WorkshopContext value={value}>
      {children}
      {value.toast}
      <div role="status" className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center print:hidden">
        {value.busy && (
          <p className="flex items-center gap-3 bg-ink px-4 py-2 text-xs font-semibold text-on-ink shadow-lift">
            <span aria-hidden className="size-2 animate-pulse bg-caramel" />
            {value.busy}
          </p>
        )}
      </div>
    </WorkshopContext>
  );
}

export function useWorkshop() {
  const value = useContext(WorkshopContext);
  if (!value) throw new Error("Falta <WorkshopProvider>.");
  return value;
}
