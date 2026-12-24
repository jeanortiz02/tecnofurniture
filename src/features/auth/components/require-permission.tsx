"use client";

import { useWorkshop } from "@/features/workshop/store";
import { EmptyState } from "@/shared/ui/states";
import type { Permission } from "../permissions";

/** Solo decide qué se muestra; el permiso real lo exige el servidor. */
export function RequirePermission({ permission, children }: { permission: Permission; children: React.ReactNode }) {
  const { can } = useWorkshop();
  return can(permission) ? children : <EmptyState title="Sin acceso" description="Tu rol no permite ver esta pantalla." />;
}
