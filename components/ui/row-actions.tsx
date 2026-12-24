import { Icon } from "@/components/icons";

const button = "grid size-10 place-items-center transition-colors duration-300";

/** Editar y eliminar un elemento de una lista. `name` lo identifica para el lector de pantalla. */
type RowActionsProps = {
  name: string;
  onEdit: () => void;
  onDelete: () => void;
  /** En columna en el teléfono, para tablas estrechas. */
  stacked?: boolean;
};

export function RowActions({ name, onEdit, onDelete, stacked }: RowActionsProps) {
  return (
    <div className={`flex shrink-0 justify-end ${stacked ? "max-sm:flex-col" : ""}`}>
      <button type="button" aria-label={`Editar ${name}`} title="Editar" onClick={onEdit} className={`${button} text-accent hover:bg-accent-soft`}>
        <Icon name="edit" className="size-4" />
      </button>
      <button type="button" aria-label={`Eliminar ${name}`} title="Eliminar" onClick={onDelete} className={`${button} text-danger hover:bg-danger-soft`}>
        <Icon name="trash" className="size-4" />
      </button>
    </div>
  );
}
