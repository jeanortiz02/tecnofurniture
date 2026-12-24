/** Logotipo: isotipo «ensamble» (dos piezas que encajan) y nombre trazado, sin fuentes. */
const word =
  "M0.0 4h16M8.0 4V26M18.5 19h14A7 7 0 1 0 30.9 23.5M49.1 14.1A7 7 0 1 0 49.1 23.9M53.7 26V12M53.7 18a6 6 0 0 1 12 0V26M70.7 19a7 7 0 1 0 14 0a7 7 0 1 0 -14 0zM89.30000000000001 26V4h12M89.30000000000001 14h10M104.80000000000001 12V20a6 6 0 0 0 12 0M116.80000000000001 12V26M121.80000000000001 26V12M121.80000000000001 19a7 7 0 0 1 8-6.6M133.3 26V12M133.3 18a6 6 0 0 1 12 0V26M151.3 26V12M151.3 6v.1M160.3 7V26M157.3 12h8M168.8 12V20a6 6 0 0 0 12 0M180.8 12V26M185.8 26V12M185.8 19a7 7 0 0 1 8-6.6M197.3 19h14A7 7 0 1 0 209.70000000000002 23.5";

type LogoProps = {
  className?: string;
  /** Color de la segunda pieza; sobre fondos oscuros usa text-caramel. */
  accent?: string;
  /** Solo el isotipo, para espacios estrechos. */
  mark?: boolean;
};

export function Logo({ className = "h-7", accent = "text-accent", mark = false }: LogoProps) {
  return (
    <svg viewBox={mark ? "0 0 32 32" : "-2 0 260 32"} role="img" aria-label="TecnoFurniture" fill="currentColor" className={`w-auto ${className}`}>
      <path d="M2 2H30V20H23V9H9V30H2z" />
      <path d="M13 13H19V23H30V30H13z" className={`fill-current ${accent}`} />
      {!mark && (
        <path
          d={word}
          transform="translate(40 1)"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.4}
          strokeLinecap="square"
        />
      )}
    </svg>
  );
}
