import type { Metadata } from "next";
import { Logo } from "@/shared/brand/logo";
import { WoodRings } from "@/shared/brand/wood-rings";
import { Icon, iconNames } from "@/shared/icons";
import { Button } from "@/shared/ui/button";
import { StatusBadge } from "@/shared/ui/status-badge";
import { AppPreview } from "@/features/design-system/components/app-preview";
import { OrderWizard } from "@/features/orders/components/order-wizard";
import { WorkshopDemo } from "@/features/design-system/components/workshop-demo";

export const metadata: Metadata = { title: "Design system | TecnoFurniture" };

const palette = [
  ["Espresso", "bg-primary"],
  ["Nogal", "bg-accent"],
  ["Caramelo", "bg-caramel"],
  ["Lino", "bg-surface-muted"],
  ["Crema", "bg-bg"],
];

const surfaces = [
  ["Espresso", "bg-espresso"],
  ["Nogal", "bg-walnut"],
  ["Arena", "bg-surface bg-sand"],
  ["Menú", "bg-surface bg-sidebar"],
  ["Lino", "bg-linen"],
  ["Veta", "bg-surface texture-grain"],
  ["Vidrio", "glass"],
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-6">
      <h2 className="font-display text-3xl tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

export default function DesignSystemPage() {
  return (
    <main className="mx-auto w-full max-w-6xl space-y-24 px-4 py-6 sm:px-8 sm:py-10">
      <header className="relative isolate shadow-lift">
        <WoodRings className="absolute inset-0 -z-10 h-full w-full" />
        <div className="glass m-4 flex animate-rise flex-col gap-12 p-8 sm:m-8 sm:p-12 md:w-1/2">
          <Logo className="h-8 self-start" />
          <div className="space-y-5">
            <h1 className="font-display text-4xl leading-tight tracking-tight sm:text-5xl">
              Madera. Orden.
              <br />
              Precisión.
            </h1>
            <p className="text-sm text-fg-muted">Sistema de diseño · Carpintería Los Pinos</p>
            <a
              href="#flujo"
              className="inline-flex h-11 items-center gap-2 bg-primary px-6 text-sm font-semibold text-on-primary transition-colors duration-300 hover:bg-primary-hover"
            >
              Probar el flujo <Icon name="arrow" className="size-4" />
            </a>
          </div>
        </div>
      </header>

      <Section title="Color y materia">
        <ul className="grid grid-cols-5 gap-2 sm:gap-4">
          {palette.map(([name, swatch]) => (
            <li key={name} className="space-y-2 text-center">
              <div className={`aspect-square border border-line ${swatch}`} />
              <p className="text-xs text-fg-muted">{name}</p>
            </li>
          ))}
        </ul>
        <ul className="grid grid-cols-2 gap-3 bg-walnut p-3 md:grid-cols-4">
          {surfaces.map(([name, surface]) => (
            <li key={name} className="space-y-2">
              <div className={`h-28 border border-line ${surface}`} />
              <p className="text-xs text-on-ink">{name}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Tipografía">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <p className="font-display text-8xl">Aa</p>
            <p className="font-display text-xl">Jost · títulos y cifras</p>
          </div>
          <div>
            <p className="text-8xl">Aa</p>
            <p className="text-xl">Manrope · interfaz y texto</p>
          </div>
        </div>
      </Section>

      <Section title="Iconos">
        <ul className="grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-11">
          {iconNames.map((name) => (
            <li
              key={name}
              className="flex flex-col items-center gap-2 border border-line bg-surface py-4 transition-colors duration-300 hover:bg-accent-soft"
            >
              <Icon name={name} className="size-6" />
              <span className="font-mono text-[11px] text-fg-muted">{name}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Botones y estados">
        <div className="flex flex-wrap items-center gap-3">
          <Button icon="arrow">Principal</Button>
          <Button variant="secondary">Secundario</Button>
          <Button variant="ghost">Texto</Button>
          <Button variant="danger">Eliminar</Button>
          <Button disabled>Inactivo</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge tone="neutral">Pendiente</StatusBadge>
          <StatusBadge tone="info">En proceso</StatusBadge>
          <StatusBadge tone="success">Terminada</StatusBadge>
          <StatusBadge tone="danger">Retrasada</StatusBadge>
          <StatusBadge tone="warning">Stock bajo</StatusBadge>
        </div>
      </Section>

      <Section title="En pantalla">
        <AppPreview />
      </Section>

      <div id="flujo" className="scroll-mt-6">
        <Section title="Nueva orden en 3 pasos">
          <div className="bg-walnut p-4 sm:p-10">
            <OrderWizard />
          </div>
        </Section>
      </div>

      <Section title="Tareas del taller">
        <WorkshopDemo />
      </Section>

      <footer className="relative isolate p-4 sm:p-10">
        <WoodRings className="absolute inset-0 -z-10 h-full w-full" />
        <p className="glass-dark max-w-2xl p-8 font-display text-3xl leading-snug text-on-ink sm:text-5xl">
          La madera no envejece, <span className="text-on-ink-muted">gana carácter.</span>
        </p>
      </footer>
    </main>
  );
}
