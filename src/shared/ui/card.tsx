import type { ComponentProps } from "react";

export function Card({ className = "", ...props }: ComponentProps<"div">) {
  return (
    <div className={` border border-line bg-surface p-5 shadow-soft ${className}`} {...props} />
  );
}
