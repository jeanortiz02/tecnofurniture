import type { Metadata } from "next";
import { AuditView } from "@/features/audit/components/audit-view";
import { listAudit } from "@/features/audit/list";
import { can } from "@/features/auth/permissions";
import { getUser } from "@/server/auth";
import { EmptyState } from "@/shared/ui/states";

export const metadata: Metadata = { title: "Bitácora | TecnoFurniture" };

export default async function Page({ searchParams }: PageProps<"/bitacora">) {
  const user = await getUser();
  if (!user || !can(user.role, "audit.view")) return <EmptyState title="Sin acceso" description="Tu rol no permite ver esta pantalla." />;
  const page = Math.min(Math.max(Math.trunc(Number((await searchParams).pagina)) || 1, 1), 10_000);
  const { entries, hasMore } = await listAudit(page);
  return <AuditView entries={entries} page={page} hasMore={hasMore} />;
}
