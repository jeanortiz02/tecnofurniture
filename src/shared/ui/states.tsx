import { Icon, type IconName } from "@/components/icons";
import { Button } from "@/components/ui/button";

/* Las tres vistas sin datos que toda pantalla debe definir. */

export function LoadingState({ label = "Cargando…" }: { label?: string }) {
  return (
    <div role="status" className="space-y-3 border border-line bg-surface p-5">
      <span className="sr-only">{label}</span>
      {["w-2/3", "w-full", "w-5/6", "w-1/2"].map((width) => (
        <div key={width} aria-hidden className={`h-4 animate-pulse bg-surface-muted ${width}`} />
      ))}
    </div>
  );
}

type MessageProps = {
  icon: IconName;
  title: string;
  description: string;
  children?: React.ReactNode;
};

function Message({ icon, title, description, children }: MessageProps) {
  return (
    <div className="flex flex-col items-center gap-3 border border-line bg-surface px-5 py-10 text-center texture-grain">
      <Icon name={icon} className="size-8 text-accent" />
      <p className="font-display text-xl">{title}</p>
      <p className="max-w-xs text-sm text-fg-muted">{description}</p>
      {children}
    </div>
  );
}

/** Vacío: `action` es el botón para empezar. */
export function EmptyState({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return (
    <Message icon="orders" title={title} description={description}>
      {action}
    </Message>
  );
}

export function ErrorState({ description, onRetry }: { description: string; onRetry: () => void }) {
  return (
    <div role="alert">
      <Message icon="alert" title="No se pudo cargar" description={description}>
        <Button variant="secondary" icon="retry" onClick={onRetry}>
          Reintentar
        </Button>
      </Message>
    </div>
  );
}
