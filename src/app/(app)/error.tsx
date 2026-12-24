"use client";

import { ErrorState } from "@/components/ui/states";

export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return <ErrorState description="Algo falló en esta pantalla. Inténtalo de nuevo." onRetry={retry} />;
}
