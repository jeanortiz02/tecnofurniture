import type { ComponentProps } from "react";

const control =
  "h-12 w-full border border-line-strong bg-surface px-4 text-base text-fg transition-colors duration-300 hover:border-fg focus:border-accent aria-invalid:border-danger";

type FieldProps = { label: string; error?: string };

export function TextField({ label, error, id, ...props }: FieldProps & ComponentProps<"input"> & { id: string }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}
      </label>
      <input
        id={id}
        className={control}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
