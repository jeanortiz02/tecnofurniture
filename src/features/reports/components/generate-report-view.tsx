"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { RequirePermission } from "@/features/auth/components/require-permission";
import { reportAllowed, reportTypes, type ReportType } from "@/features/workshop/state";
import { useWorkshop } from "@/features/workshop/store";
import { Icon, type IconName } from "@/shared/icons";
import { PageHeader } from "@/shared/layout/page-header";
import { Button, buttonClass } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { TextField } from "@/shared/ui/field";

const icons: Record<ReportType, IconName> = { production: "orders", inventory: "inventory", finished: "products", suppliers: "truck" };

export function GenerateReportView() {
  return (
    <RequirePermission permission="reports.manage">
      <Generate />
    </RequirePermission>
  );
}

function Generate() {
  const { user, generateReport } = useWorkshop();
  const router = useRouter();
  const [type, setType] = useState<ReportType | "">("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [busy, setBusy] = useState(false);
  const badRange = from !== "" && to !== "" && from > to;

  return (
    <>
      <PageHeader title="Generar reporte">
        <Link href="/reportes" className={buttonClass("ghost")}>
          Volver a reportes
        </Link>
      </PageHeader>
      <Card className="mx-auto max-w-2xl">
        <form
          className="space-y-6"
          onSubmit={async (event) => {
            event.preventDefault();
            if (!type || badRange) return;
            setBusy(true);
            const id = await generateReport(type, from, to);
            setBusy(false);
            if (id) router.push(`/reportes/${id}`);
          }}
        >
          <fieldset>
            <legend className="mb-3 font-display text-xl">¿Qué quieres ver?</legend>
            <div className="grid grid-cols-2 gap-3">
              {(Object.keys(reportTypes) as ReportType[])
                .filter((key) => reportAllowed(user.role, key))
                .map((key) => (
                  <label
                    key={key}
                    className="flex cursor-pointer flex-col items-center gap-3 border border-line px-3 py-6 text-center text-sm font-semibold transition-colors duration-300 hover:border-line-strong has-checked:border-primary has-checked:bg-accent-soft has-focus-visible:outline-2 has-focus-visible:outline-accent"
                  >
                    <input type="radio" name="type" className="sr-only" checked={type === key} onChange={() => setType(key)} />
                    <Icon name={icons[key]} className="size-9 text-accent" />
                    {reportTypes[key]}
                  </label>
                ))}
            </div>
          </fieldset>
          {type === "production" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField id="from" label="Entrega desde (opcional)" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
              <TextField
                id="to"
                label="Hasta (opcional)"
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                error={badRange ? "Debe ser igual o posterior al inicio." : undefined}
              />
            </div>
          )}
          <Button type="submit" icon="arrow" disabled={!type || badRange || busy}>
            {busy ? "Generando…" : "Generar reporte"}
          </Button>
        </form>
      </Card>
    </>
  );
}
