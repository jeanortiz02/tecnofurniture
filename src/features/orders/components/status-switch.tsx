import { statuses, type Order, type Status } from "@/features/workshop/data";

const tones = {
  neutral: "bg-neutral-soft text-neutral",
  info: "bg-info-soft text-info",
  success: "bg-success-soft text-success",
  danger: "bg-danger-soft text-danger",
};

/** Desplegable de estado en la propia fila. «Retrasada» se ve, pero no se puede elegir. */
export function StatusSwitch({ order, onChange }: { order: Order; onChange: (status: Status) => void }) {
  return (
    <select
      aria-label={`Estado de ${order.code}`}
      value={order.status}
      onChange={(event) => onChange(event.target.value as Status)}
      className={`h-10 w-36 cursor-pointer border border-line px-2 text-xs font-semibold transition-colors duration-300 hover:border-line-strong max-sm:w-28 ${tones[statuses[order.status].tone]}`}
    >
      {order.status === "late" && (
        <option value="late" disabled>
          {statuses.late.label}
        </option>
      )}
      {(["pending", "active", "done"] as const).map((status) => (
        <option key={status} value={status}>
          {statuses[status].label}
        </option>
      ))}
    </select>
  );
}
