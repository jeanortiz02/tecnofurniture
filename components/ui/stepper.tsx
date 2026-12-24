import { Icon } from "@/components/icons";

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex items-center gap-2">
      {steps.map((step, i) => (
        <li key={step} aria-current={i === current ? "step" : undefined} className="flex flex-1 items-center gap-2 last:flex-none">
          <span
            className={`grid size-8 shrink-0 place-items-center text-xs font-semibold transition-colors duration-500 ${
              i <= current ? "bg-primary text-on-primary" : "bg-surface-muted text-fg-muted"
            }`}
          >
            {i < current ? <Icon name="check" className="size-4" /> : i + 1}
          </span>
          <span className={`text-sm ${i === current ? "font-semibold" : "text-fg-muted max-sm:sr-only"}`}>{step}</span>
          {i < steps.length - 1 && <span aria-hidden className="h-px flex-1 bg-line" />}
        </li>
      ))}
    </ol>
  );
}
