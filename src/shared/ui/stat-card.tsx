import { Icon, type IconName } from "@/shared/icons";

type StatCardProps = {
  label: string;
  value: string;
  icon: IconName;
  featured?: boolean;
};

export function StatCard({ label, value, icon, featured = false }: StatCardProps) {
  return (
    <div
      className={`flex flex-col gap-6 p-5 shadow-soft transition-all duration-500 ease-calm hover:-translate-y-1 hover:shadow-lift ${
        featured ? "bg-espresso text-on-ink" : "border border-accent/25 bg-surface bg-sand"
      }`}
    >
      <span className={`grid size-10 place-items-center ${featured ? "bg-on-ink/10 text-caramel" : "bg-walnut text-on-ink"}`}>
        <Icon name={icon} className="size-6" />
      </span>
      <div className="flex items-end justify-between gap-3">
        <p className={`text-sm ${featured ? "text-on-ink-muted" : "text-fg-muted"}`}>{label}</p>
        <p className="font-display text-4xl leading-none tabular-nums">{value}</p>
      </div>
    </div>
  );
}
