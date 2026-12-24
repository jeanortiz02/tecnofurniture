type StockMeterProps = {
  name: string;
  quantity: number;
  minimum: number;
  capacity: number;
  unit: string;
};

export function StockMeter({ name, quantity, minimum, capacity, unit }: StockMeterProps) {
  const low = quantity <= minimum;
  return (
    <div className="space-y-2">
      <div className="flex justify-between gap-3 text-sm">
        <span className="font-semibold">{name}</span>
        <span className={`tabular-nums ${low ? "text-danger" : "text-fg-muted"}`}>
          {quantity} {unit}
          {low && " · bajo"}
        </span>
      </div>
      <div
        role="meter"
        aria-label={name}
        aria-valuenow={quantity}
        aria-valuemin={0}
        aria-valuemax={capacity}
        className="h-1.5 overflow-hidden bg-surface-muted"
      >
        <div
          className={`h-full ${low ? "bg-danger" : "bg-walnut"}`}
          style={{ width: `${Math.min(100, (quantity / capacity) * 100)}%` }}
        />
      </div>
    </div>
  );
}
