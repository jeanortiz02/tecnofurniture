import type { ComponentProps } from "react";

export function Card({ className = "", ...props }: ComponentProps<"div">) {
  return (
    <div className={` border border-line border-t-4 border-t-accent bg-surface p-5 shadow-lift ${className}`} {...props} />
  );
}
