const tones = {
  neutral: "bg-neutral-soft text-neutral",
  info: "bg-info-soft text-info",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};

type StatusBadgeProps = {
  tone: keyof typeof tones;
  children: React.ReactNode;
};

/** El texto es obligatorio: el estado nunca se comunica solo con color. */
export function StatusBadge({ tone, children }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}
    >
      <span aria-hidden className="size-1.5 bg-current" />
      {children}
    </span>
  );
}
