"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { Icon, type IconName } from "@/components/icons";

const sections: { href: string; icon: IconName; label: string; short?: string }[] = [
  { href: "/", icon: "panel", label: "Panel" },
  { href: "/planificacion", icon: "plan", label: "Planificación", short: "Plan" },
  { href: "/ordenes", icon: "orders", label: "Órdenes" },
  { href: "/inventario", icon: "inventory", label: "Inventario" },
  { href: "/terminados", icon: "products", label: "Terminados" },
  { href: "/recursos", icon: "resources", label: "Recursos" },
];

/** Barra lateral en escritorio y barra inferior en el teléfono. */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex-1 md:grid md:grid-cols-[14rem_1fr]">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-surface focus:p-3">
        Saltar al contenido
      </a>
      <div className="bg-espresso text-on-ink">
        <div className="p-4 md:sticky md:top-0">
          <Logo className="mx-2 h-5" accent="text-caramel" />
          <nav aria-label="Secciones" className="fixed inset-x-0 bottom-0 z-40 bg-ink md:static md:mt-8 md:bg-transparent">
            <ul className="grid grid-cols-6 md:flex md:flex-col md:gap-1">
              {sections.map(({ href, icon, label, short }) => {
                const current = href === "/" ? pathname === "/" : pathname.startsWith(href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={current ? "page" : undefined}
                      className={`flex flex-col items-center gap-1 py-2 text-[10px] transition-colors duration-300 md:flex-row md:gap-3 md:px-3 md:py-2.5 md:text-sm ${
                        current ? "bg-on-ink font-semibold text-ink" : "text-on-ink-muted hover:text-on-ink"
                      }`}
                    >
                      <Icon name={icon} />
                      <span className={short ? "max-md:sr-only" : ""}>{label}</span>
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
          </nav>
        </div>
      </div>
      <main id="contenido" className="mx-auto w-full min-w-0 max-w-5xl px-4 pb-24 pt-6 sm:px-8 md:pb-10">
        {children}
      </main>
    </div>
  );
}
