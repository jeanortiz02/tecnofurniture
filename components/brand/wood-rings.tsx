/** Textura de marca: corte transversal de un tronco, dibujado sin imágenes externas. */
function ring(index: number) {
  const points = 72;
  return (
    Array.from({ length: points }, (_, i) => {
      const angle = (i / points) * Math.PI * 2;
      const wobble =
        1 + 0.035 * Math.sin(3 * angle + index * 0.35) + 0.018 * Math.sin(7 * angle - index * 0.6);
      const radius = (8 + index * 9) * wobble;
      const x = (200 + radius * Math.cos(angle)).toFixed(1);
      const y = (200 + radius * Math.sin(angle)).toFixed(1);
      return `${i ? "L" : "M"}${x} ${y}`;
    }).join("") + "Z"
  );
}

export function WoodRings({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden className={className}>
      <defs>
        <radialGradient id="heartwood">
          <stop offset="0%" stopColor="#4a2410" />
          <stop offset="40%" stopColor="#8a4b23" />
          <stop offset="75%" stopColor="#c98a4b" />
          <stop offset="100%" stopColor="#8f5a30" />
        </radialGradient>
      </defs>
      <rect width="400" height="400" fill="url(#heartwood)" />
      <g fill="none" stroke="#2b1408">
        {Array.from({ length: 32 }, (_, i) => (
          <path key={i} d={ring(i)} strokeOpacity={i % 3 ? 0.22 : 0.45} strokeWidth={i % 3 ? 1 : 2.2} />
        ))}
      </g>
      <path d="M200 200L332 92M200 200L96 318" stroke="#2b1408" strokeOpacity={0.35} strokeWidth={2} />
    </svg>
  );
}
