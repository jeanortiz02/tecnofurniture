import { Logo } from "@/components/brand/logo";
import { WoodRings } from "@/components/brand/wood-rings";
import { Icon, type IconName } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { StockMeter } from "@/components/ui/stock-meter";

const nav: [IconName, string][] = [
  ["panel", "Panel"],
  ["plan", "Planificación"],
  ["orders", "Órdenes"],
  ["inventory", "Inventario"],
  ["products", "Terminados"],
  ["resources", "Recursos"],
];

const orders = [
  { code: "OP-0142", product: "Mesa de comedor", due: "08/01", tone: "info", status: "En proceso" },
  { code: "OP-0141", product: "Silla de oficina", due: "05/01", tone: "neutral", status: "Pendiente" },
  { code: "OP-0139", product: "Armario", due: "18/12", tone: "danger", status: "Retrasada" },
  { code: "OP-0137", product: "Cama", due: "15/12", tone: "success", status: "Terminada" },
] as const;

/** Maqueta estática: muestra cómo conviven los componentes en una pantalla real. */
export function AppPreview() {
  return (
    <div className="relative isolate shadow-lift">
      <WoodRings className="absolute inset-0 -z-10 h-full w-full" />
      <div className="grid gap-3 p-3 sm:p-6 md:grid-cols-[13rem_1fr]">
      <aside className="glass-dark min-w-0 p-4 text-on-ink">
        <Logo className="mx-2 h-5" accent="text-caramel" />
        <ul className="mt-6 flex gap-1 overflow-x-auto md:flex-col">
          {nav.map(([icon, label], i) => (
            <li
              key={label}
              className={`flex shrink-0 items-center gap-3 px-3 py-2.5 text-sm ${
                i === 0 ? "bg-on-ink font-semibold text-ink" : "text-on-ink-muted"
              }`}
            >
              <Icon name={icon} />
              {label}
            </li>
          ))}
        </ul>
      </aside>
      <div className="glass min-w-0 space-y-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-2xl">Hoy en el taller</h3>
          <Button icon="plus">Nueva orden</Button>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <StatCard featured icon="orders" label="En proceso" value="12" />
          <StatCard icon="alert" label="Retrasadas" value="2" />
          <StatCard icon="products" label="Terminados" value="38" />
        </div>
        <div className="grid gap-3 xl:grid-cols-[3fr_2fr]">
          <Card>
            <ul className="divide-y divide-line">
              {orders.map((order) => (
                <li
                  key={order.code}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-semibold">{order.product}</p>
                    <p className="font-mono text-xs text-fg-muted">
                      {order.code} · {order.due}
                    </p>
                  </div>
                  <StatusBadge tone={order.tone}>{order.status}</StatusBadge>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="space-y-5">
            <StockMeter name="Madera de pino" quantity={120} minimum={50} capacity={200} unit="tablas" />
            <StockMeter name="Barniz" quantity={8} minimum={10} capacity={60} unit="L" />
            <StockMeter name="Herrajes" quantity={340} minimum={100} capacity={500} unit="und" />
          </Card>
        </div>
      </div>
      </div>
    </div>
  );
}
