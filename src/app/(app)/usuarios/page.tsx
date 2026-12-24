import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { UsersView } from "@/features/users/components/users-view";
import { listUsers } from "@/features/users/list";
import { getUser } from "@/server/auth";
import { LoadingState } from "@/shared/ui/states";
import { EmptyState } from "@/shared/ui/states";
import { can } from "@/features/auth/permissions";

export const metadata: Metadata = { title: "Usuarios | TecnoFurniture" };

async function Users() {
  await connection();
  const user = await getUser();
  if (!user || !can(user.role, "users.manage")) return <EmptyState title="Sin acceso" description="Tu rol no permite ver esta pantalla." />;
  return <UsersView initial={await listUsers()} />;
}

export default function Page() {
  return (
    <Suspense fallback={<LoadingState />}>
      <Users />
    </Suspense>
  );
}
