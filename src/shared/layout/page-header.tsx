/** Banda de título de cada pantalla con su acción principal. */
export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    // Sobre espresso, el botón de la pantalla pasa a claro.
    <header className="mb-6 flex flex-wrap items-center justify-between gap-3 bg-espresso px-5 py-5 text-on-ink shadow-lift print:bg-none print:p-0 print:text-fg print:shadow-none sm:px-6 [&_.group]:bg-on-ink [&_.group]:text-ink [&_.group:hover]:bg-white">
      <h1 className="border-l-4 border-caramel pl-3 font-display text-3xl tracking-tight">{title}</h1>
      {children}
    </header>
  );
}
