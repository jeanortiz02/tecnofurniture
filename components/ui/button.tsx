import type { ComponentProps } from "react";
import { Icon, type IconName } from "@/components/icons";

const variants = {
  primary: "bg-primary text-on-primary shadow-soft hover:bg-primary-hover hover:shadow-lift",
  secondary: "border border-line-strong text-fg hover:border-fg hover:bg-surface",
  ghost: "text-accent hover:bg-accent-soft",
  light: "bg-on-ink text-ink hover:bg-white",
  danger: "border border-danger text-danger hover:bg-danger-soft",
};

/** Las mismas clases para un botón o un enlace que se ve como botón. */
export function buttonClass(variant: keyof typeof variants = "primary", className = "") {
  return `group inline-flex h-11 items-center justify-center gap-2 px-6 text-sm font-semibold transition-all duration-300 ease-calm active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 ${variants[variant]} ${className}`;
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof variants;
  icon?: IconName;
};

export function Button({
  variant = "primary",
  type = "button",
  icon,
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClass(variant, className)}
      {...props}
    >
      {children}
      {icon && (
        <Icon name={icon} className="size-4 transition-transform duration-300 ease-calm group-hover:translate-x-0.5" />
      )}
    </button>
  );
}
