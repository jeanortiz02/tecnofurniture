import Link from "next/link";
import { Icon, type IconName } from "@/shared/icons";

type StatCardProps = {
  label: string;
  value: string;
  icon: IconName;
  featured?: boolean;
  /** Si se da, toda la tarjeta lleva a la lista que resume. */
  href?: string;
};

export function StatCard({ label, value, icon, featured = false, href }: StatCardProps) {
  const className = `group flex flex-col gap-6 p-5 shadow-soft transition-all duration-500 ease-calm hover:-translate-y-1 hover:shadow-lift ${
    featured ? "bg-espresso text-on-ink" : "border border-accent/25 bg-surface bg-sand"
  }`;
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span className={`grid size-10 place-items-center ${featured ? "bg-on-ink/10 text-caramel" : "bg-walnut text-on-ink"}`}>
          <Icon name={icon} className="size-6" />
        </span>
        {href && <Icon name="arrow" className={`size-5 transition-transform duration-300 ease-calm group-hover:translate-x-1 ${featured ? "text-caramel" : "text-accent"}`} />}
      </div>
      <div className="flex items-end justify-between gap-3">
        <p className={`text-sm ${featured ? "text-on-ink-muted" : "text-fg-muted"}`}>{label}</p>
        <p className="font-display text-4xl leading-none tabular-nums">{value}</p>
      </div>
    </>
  );
  return href ? (
    <Link href={href} className={className}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}
