import type { ComponentProps } from "react";

const control =
  "h-12 w-full border border-line-strong bg-surface px-4 text-base text-fg transition-colors duration-300 hover:border-fg focus:border-accent aria-invalid:border-danger";

type FieldProps = { id: string; label: string; error?: string };

/** Etiqueta y mensaje de error comunes a todos los campos. */
function Field({ id, label, error, children }: FieldProps & { children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

const invalid = (id: string, error?: string) => ({
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${id}-error` : undefined,
});

export function TextField({ label, error, id, ...props }: FieldProps & ComponentProps<"input">) {
  return (
    <Field id={id} label={label} error={error}>
      <input id={id} className={control} {...invalid(id, error)} {...props} />
    </Field>
  );
}

/** Cantidad con su unidad a la vista (tablas, L, und). */
export function NumberField({ label, error, id, unit, ...props }: FieldProps & ComponentProps<"input"> & { unit: string }) {
  return (
    <Field id={id} label={label} error={error}>
      <div className="flex">
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          className={`${control} min-w-0 tabular-nums`}
          {...invalid(id, error)}
          {...props}
        />
        <span className="grid shrink-0 place-items-center border border-l-0 border-line-strong bg-surface-muted px-4 text-sm text-fg-muted">
          {unit}
        </span>
      </div>
    </Field>
  );
}

type Option = { value: string; label: string; disabled?: boolean };

export function SelectField({
  label,
  error,
  id,
  options,
  placeholder = "Elige una opción",
  ...props
}: FieldProps & ComponentProps<"select"> & { options: Option[]; placeholder?: string }) {
  return (
    <Field id={id} label={label} error={error}>
      <select id={id} className={control} {...invalid(id, error)} {...props}>
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}
