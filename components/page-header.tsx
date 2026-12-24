/** Título de pantalla con su acción principal. */
export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="font-display text-3xl tracking-tight">{title}</h1>
      {children}
    </header>
  );
}
