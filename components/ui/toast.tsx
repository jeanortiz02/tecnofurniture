"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/icons";

/** Aviso breve tras guardar. La región queda montada para que el lector lo anuncie. */
export function Toast({ message, onDone }: { message: string; onDone: () => void }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onDone, 4000);
    return () => clearTimeout(timer);
  }, [message, onDone]);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-20 md:bottom-4 z-50 flex justify-center">
      {message && (
        <p className="flex animate-rise items-center gap-3 bg-ink px-5 py-3 text-sm font-semibold text-on-ink shadow-lift">
          <Icon name="check" className="size-4 text-caramel" />
          {message}
        </p>
      )}
    </div>
  );
}

export function useToast() {
  const [message, setMessage] = useState("");
  const clear = useCallback(() => setMessage(""), []);
  return { show: setMessage, toast: <Toast message={message} onDone={clear} /> };
}
