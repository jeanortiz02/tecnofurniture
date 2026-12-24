import { useEffect, useState } from "react";
import { menuCookie } from "./menu-cookie";

/** Menú fijo o de solo iconos. El compacto se despliega con el ratón o el teclado. */
export function useMenu(initialCompact: boolean) {
  const [compact, setCompact] = useState(initialCompact);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  function toggle() {
    document.cookie = `${menuCookie}=${compact ? "0" : "1"}; path=/; max-age=31536000; samesite=lax`;
    setCompact(!compact);
    setOpen(false);
  }

  const reveal = {
    // Con el dedo no hay «pasar por encima»: el toque abre la sección directamente.
    onPointerEnter: (event: React.PointerEvent) => {
      if (event.pointerType === "mouse") setOpen(true);
    },
    onPointerLeave: () => setOpen(false),
    onFocus: (event: React.FocusEvent) => {
      if (event.target.matches(":focus-visible")) setOpen(true);
    },
    onBlur: (event: React.FocusEvent) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    },
  };

  return { compact, wide: !compact || open, toggle, reveal };
}
