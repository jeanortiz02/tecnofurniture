"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { PasswordDialog } from "@/features/auth/components/password-dialog";
import { authClient } from "@/features/auth/client";
import { roles, type Permission } from "@/features/auth/permissions";
import { useWorkshop } from "@/features/workshop/store";
import { Logo } from "@/shared/brand/logo";
import { Icon, type IconName } from "@/shared/icons";
import { useMenu } from "./use-menu";

type Section = { href: string; icon: IconName; label: string; short?: string; needs?: Permission };

const groups: { title: string; items: Section[] }[] = [
  {
    title: "Taller",
    items: [
      { href: "/", icon: "panel", label: "Panel" },
      { href: "/planificacion", icon: "plan", label: "Planificación", short: "Plan" },
      { href: "/ordenes", icon: "orders", label: "Órdenes" },
      { href: "/recursos", icon: "resources", label: "Recursos" },
    ],
  },
  {
    title: "Almacén",
    items: [
      { href: "/inventario", icon: "inventory", label: "Inventario" },
      { href: "/terminados", icon: "products", label: "Terminados" },
      { href: "/proveedores", icon: "truck", label: "Proveedores", needs: "suppliers.manage" },
    ],
  },
  {
    title: "Gestión",
    items: [
      { href: "/reportes", icon: "report", label: "Reportes", needs: "reports.manage" },
      { href: "/usuarios", icon: "users", label: "Usuarios", needs: "users.manage" },
      { href: "/bitacora", icon: "history", label: "Bitácora", needs: "audit.view" },
    ],
  },
];

const accountAction = "flex shrink-0 items-center gap-3 p-3 text-left text-sm text-fg-muted transition-colors duration-300 hover:bg-accent-soft hover:text-fg";

/** Barra lateral en escritorio y barra inferior en el teléfono. */
export function AppShell({ children, compactMenu }: { children: React.ReactNode; compactMenu: boolean }) {
  const pathname = usePathname();
  const { can, user, show } = useWorkshop();
  const [changing, setChanging] = useState(false);
  const { compact, wide, toggle, reveal } = useMenu(compactMenu);
  const toggleLabel = compact ? "Dejar menú abierto" : "Mostrar solo iconos";
  // Texto que el menú de solo iconos esconde a la vista, no a los lectores de pantalla.
  const text = `whitespace-nowrap transition-opacity duration-300 ${wide ? "" : "md:opacity-0"}`;

  async function signOut() {
    await authClient.signOut();
    window.location.replace("/acceso");
  }

  return (
    <div className={`flex-1 md:grid ${compact ? "md:grid-cols-[4.75rem_1fr]" : "md:grid-cols-[14rem_1fr]"}`}>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-surface focus:p-3">
        Saltar al contenido
      </a>
      <div className="border-line bg-surface bg-sidebar text-fg max-md:border-b md:border-r print:hidden">
        {/* A toda la altura: el menú arriba y la cuenta fija abajo. */}
        <div
          {...reveal}
          className={`p-4 md:sticky md:top-0 md:z-30 md:flex md:h-dvh md:flex-col md:overflow-hidden md:bg-surface md:bg-sidebar md:transition-[width,box-shadow] md:duration-300 md:ease-calm ${
            compact && wide ? "md:w-56 md:border-r md:border-line md:shadow-lift" : "md:w-full"
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <Logo className={`mx-2 h-5 ${wide ? "" : "md:hidden"}`} />
            {!wide && <Logo mark className="mx-3 h-5 max-md:hidden" />}
            <button type="button" onClick={() => setChanging(true)} className="ml-auto p-2 text-xs text-fg-muted hover:text-fg md:hidden">
              Contraseña
            </button>
            <button type="button" onClick={signOut} className="flex items-center gap-2 p-2 text-xs text-fg-muted hover:text-fg md:hidden">
              <Icon name="logout" className="size-4" /> Salir
            </button>
          </div>
          <nav aria-label="Secciones" className={`fixed inset-x-0 bottom-0 z-40 border-line bg-surface max-md:border-t md:static md:mt-6 md:min-h-0 md:flex-1 md:overflow-y-auto md:overflow-x-hidden md:bg-transparent md:[scrollbar-color:var(--line)_transparent] ${wide ? "md:[scrollbar-width:thin]" : "md:[scrollbar-width:none]"}`}>
            {/* En el teléfono es una sola fila; desde `md`, un bloque por sección. */}
            <ul className="flex overflow-x-auto md:block md:space-y-6 md:overflow-x-visible">
              {groups.map((group) => {
                const items = group.items.filter((section) => !section.needs || can(section.needs));
                if (items.length === 0) return null;
                return (
                  <li key={group.title} className="max-md:contents">
                    <p id={`menu-${group.title}`} className={`mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-muted max-md:hidden ${text}`}>
                      {group.title}
                    </p>
                    <ul aria-labelledby={`menu-${group.title}`} className="contents md:flex md:flex-col md:gap-1">
                      {items.map(({ href, icon, label, short }) => {
                        const current = href === "/" ? pathname === "/" : pathname.startsWith(href);
                        return (
                          <li key={href} className="min-w-16 flex-1 md:flex-none">
                            <Link
                              href={href}
                              aria-current={current ? "page" : undefined}
                              className={`flex flex-col items-center gap-1 py-2 text-[10px] transition-all duration-300 ease-calm md:flex-row md:gap-3 md:px-3 md:py-1.5 md:text-sm ${
                                current ? "bg-walnut font-semibold text-on-ink shadow-lift" : "text-fg hover:bg-accent-soft md:hover:pl-4"
                              }`}
                            >
                              <Icon name={icon} className={`size-5 ${current ? "text-on-ink" : "text-accent"}`} />
                              <span className={`${short ? "max-md:sr-only" : ""} ${text}`}>{label}</span>
                              {short && (
                                <span aria-hidden className="md:hidden">
                                  {short}
                                </span>
                              )}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="mt-4 max-md:hidden">
            {/* Abierto llevan texto; en solo iconos queda para los lectores de pantalla. */}
            <div className="mb-2 flex flex-col gap-1">
              <button type="button" onClick={toggle} title={toggleLabel} className={accountAction}>
                <Icon name="menu" />
                <span className={wide ? "whitespace-nowrap" : "sr-only"}>{toggleLabel}</span>
              </button>
              <button type="button" onClick={signOut} title="Cerrar sesión" className={accountAction}>
                <Icon name="logout" />
                <span className={wide ? "whitespace-nowrap" : "sr-only"}>Cerrar sesión</span>
              </button>
            </div>
            <div className="flex items-center gap-2 border-t border-line pt-4">
              <p className={`min-w-0 flex-1 space-y-0.5 px-3 ${wide ? "" : "md:sr-only"}`}>
                <span className="block truncate text-sm font-semibold">{user.name}</span>
                <span className="block truncate text-xs text-fg-muted">{roles[user.role]}</span>
              </p>
              <button type="button" onClick={() => setChanging(true)} aria-label="Cambiar contraseña" title="Cambiar contraseña" className={accountAction}>
                <Icon name="lock" />
              </button>
            </div>
          </div>
        </div>
      </div>
      {changing && (
        <PasswordDialog
          onClose={() => setChanging(false)}
          onDone={() => {
            setChanging(false);
            show("Contraseña cambiada");
          }}
        />
      )}
      <main id="contenido" className="mx-auto w-full min-w-0 max-w-5xl px-4 pb-24 pt-6 sm:px-8 md:pb-10">
        {children}
      </main>
    </div>
  );
}
