import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { visibleState } from "@/features/workshop/state";
import { WorkshopProvider } from "@/features/workshop/store";
import { getUser } from "@/server/auth";
import { isDatabaseConfigured } from "@/server/db";
import { loadState } from "@/server/workshop";
import { AppShell } from "@/shared/layout/app-shell";
import { menuCookie } from "@/shared/layout/menu-cookie";
import { LoadingState } from "@/shared/ui/states";

function Setup({ title, help }: { title: string; help: string }) {
  return (
    <main className="p-8">
      <h1 className="font-display text-2xl">{title}</h1>
      <p className="mt-2 text-sm">{help}</p>
    </main>
  );
}

/* Nada de lo que hay dentro se genera sin una sesión válida. */
async function Session({ children }: { children: React.ReactNode }) {
  if (!isDatabaseConfigured()) {
    return <Setup title="Falta configurar la base de datos" help="Completa .env.local (mira .env.example) y ejecuta «npm run db:setup»." />;
  }
  const user = await getUser();
  if (!user) redirect("/acceso");
  // 42P01: la tabla no existe, es decir, falta preparar la base.
  const loaded = await loadState().catch((error) => {
    if (error?.code === "42P01") return null;
    throw error;
  });
  if (!loaded) return <Setup title="La base de datos no está al día" help="Ejecuta «npm run db:setup» y recarga la página." />;
  const { version, state } = loaded;
  const compactMenu = (await cookies()).get(menuCookie)?.value === "1";

  return (
    <WorkshopProvider key={user.id} live version={version} initial={visibleState(state, user.role)} user={{ name: user.name, role: user.role }}>
      <AppShell compactMenu={compactMenu}>{children}</AppShell>
    </WorkshopProvider>
  );
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <main className="p-8">
          <LoadingState />
        </main>
      }
    >
      <Session>{children}</Session>
    </Suspense>
  );
}
