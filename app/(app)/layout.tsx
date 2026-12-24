import { AppShell } from "@/components/app-shell";
import { WorkshopProvider } from "@/components/production/store";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <WorkshopProvider>
      <AppShell>{children}</AppShell>
    </WorkshopProvider>
  );
}
