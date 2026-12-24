import { Icon } from "@/components/icons";

type StepperProps = {
  steps: string[];
  current: number;
  /** Lo elegido en cada paso; se muestra bajo su nombre. */
  details?: (string | undefined)[];
};

/** Progreso sobre fondo oscuro: en fila en el teléfono y en columna desde `md`. */
export function Stepper({ steps, current, details = [] }: StepperProps) {
  return (
    <ol className="flex gap-4 md:flex-col md:gap-0">
      {steps.map((step, i) => (
        <li
          key={step}
          aria-current={i === current ? "step" : undefined}
          className="relative flex flex-1 flex-col gap-2 md:flex-none md:flex-row md:gap-4 md:pb-8 md:last:pb-0"
        >
          {i < steps.length - 1 && <span aria-hidden className="absolute bottom-1 left-4 top-9 w-px bg-on-ink/20 max-md:hidden" />}
          <span
            className={`grid size-8 shrink-0 place-items-center border text-xs font-semibold transition-colors duration-500 ${
              i < current
                ? "border-caramel bg-caramel text-ink"
                : i === current
                  ? "border-on-ink bg-on-ink text-ink"
                  : "border-on-ink/30 text-on-ink-muted"
            }`}
          >
            {i < current ? <Icon name="check" className="size-4" /> : i + 1}
          </span>
          <span className="min-w-0">
            <span className={`block text-sm md:leading-8 ${i === current ? "font-semibold" : "text-on-ink-muted"}`}>{step}</span>
            {details[i] && <span className="block text-xs text-caramel">{details[i]}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}
