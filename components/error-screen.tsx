import { Logo } from "@/components/brand/logo";
import { WoodRings } from "@/components/brand/wood-rings";

type ErrorScreenProps = {
  code: string;
  title: string;
  description: string;
  /** La salida: volver o reintentar. */
  children: React.ReactNode;
};

/** Pantalla completa para cuando no hay nada más que mostrar. */
export function ErrorScreen({ code, title, description, children }: ErrorScreenProps) {
  return (
    <main className="relative isolate grid min-h-dvh flex-1 place-items-center p-4">
      <WoodRings className="absolute inset-0 -z-10 h-full w-full" />
      <div className="glass flex w-full max-w-md animate-rise flex-col items-center gap-5 p-8 text-center sm:p-12">
        <Logo className="h-6" />
        <p className="font-display text-7xl leading-none text-accent">{code}</p>
        <h1 className="font-display text-2xl">{title}</h1>
        <p className="text-sm text-fg-muted">{description}</p>
        <div className="flex flex-wrap justify-center gap-3">{children}</div>
      </div>
    </main>
  );
}
