"use client";

import { useState } from "react";
import { Icon, type IconName } from "@/shared/icons";
import { Button } from "@/shared/ui/button";
import { TextField } from "@/shared/ui/field";
import { Stepper } from "@/shared/ui/stepper";
import { formatDate } from "@/features/workshop/data";

const steps = ["Producto", "Cantidad", "Confirmar"];
const titles = ["¿Qué vas a fabricar?", "¿Cuántas y para cuándo?", "Revisa la orden"];
const products: [IconName, string][] = [
  ["table", "Mesa de comedor"],
  ["products", "Silla de oficina"],
  ["wardrobe", "Armario"],
  ["bed", "Cama"],
];
const terms: [string, number][] = [
  ["En 1 semana", 7],
  ["En 2 semanas", 14],
  ["En 1 mes", 30],
];

/** Fecha local (aaaa-mm-dd) dentro de `days` días. */
function inDays(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, "0")).join("-");
}

export function OrderWizard({ onCreate }: { onCreate?: (product: string, quantity: number, due: string) => void }) {
  const [step, setStep] = useState(0);
  const [product, setProduct] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [date, setDate] = useState("");
  const [done, setDone] = useState(false);

  const amount = Number(quantity);
  const validQuantity = Number.isInteger(amount) && amount > 0;
  const canContinue = step === 0 ? product !== "" : step === 1 ? validQuantity && date !== "" : true;
  const icon = products.find(([, name]) => name === product)?.[0] ?? "orders";

  function reset() {
    setStep(0);
    setProduct("");
    setQuantity("1");
    setDate("");
    setDone(false);
  }

  return (
    <div className="mx-auto grid max-w-4xl border border-line bg-surface bg-sand shadow-lift md:grid-cols-[15rem_1fr]">
      <div className="bg-espresso p-5 text-on-ink sm:p-8">
        <Stepper
          steps={steps}
          current={done ? steps.length : step}
          details={[
            step > 0 ? product : undefined,
            step > 1 ? `${quantity} und · ${formatDate(date)}` : undefined,
          ]}
        />
      </div>

      {done ? (
        <div className="flex min-h-112 animate-rise flex-col items-center justify-center gap-4 p-6 text-center">
          <span className="grid size-16 place-items-center bg-success-soft text-success">
            <Icon name="check" className="size-8" />
          </span>
          <p role="status" className="font-display text-3xl">Orden creada</p>
          <p className="text-sm text-fg-muted">
            {quantity} × {product}, para el {formatDate(date)}
          </p>
          <Button variant="secondary" onClick={reset}>Crear otra</Button>
        </div>
      ) : (
        <form
          className="flex min-h-112 min-w-0 flex-col p-5 sm:p-8"
          onSubmit={(event) => {
            event.preventDefault();
            if (!canContinue) return;
            if (step < steps.length - 1) setStep(step + 1);
            else {
              onCreate?.(product, amount, date);
              setDone(true);
            }
          }}
        >
          <div key={step} className="flex-1 animate-rise">
            <h2 className="mb-6 font-display text-2xl">{titles[step]}</h2>

            {step === 0 && (
              <fieldset className="grid grid-cols-2 gap-3">
                <legend className="sr-only">{titles[0]}</legend>
                {products.map(([productIcon, name]) => (
                  <label
                    key={name}
                    className="group flex cursor-pointer flex-col items-center gap-4 border border-line px-3 py-7 text-center text-sm font-semibold transition-all duration-300 ease-calm hover:-translate-y-0.5 hover:border-line-strong hover:shadow-soft has-checked:border-primary has-checked:bg-accent-soft has-focus-visible:outline-2 has-focus-visible:outline-accent"
                  >
                    <input
                      type="radio"
                      name="product"
                      className="peer sr-only"
                      checked={product === name}
                      onChange={() => setProduct(name)}
                    />
                    <Icon name={productIcon} className="size-12 text-accent" />
                    <span className="peer-checked:underline peer-checked:underline-offset-4">{name}</span>
                  </label>
                ))}
              </fieldset>
            )}

            {step === 1 && (
              <div className="space-y-6">
                <div className="space-y-1.5">
                  <label htmlFor="quantity" className="block text-sm font-semibold">
                    Cantidad
                  </label>
                  <div className="flex items-center gap-2">
                    <Button variant="secondary" aria-label="Restar uno" className="h-14! w-14 px-0!" disabled={!validQuantity || amount <= 1} onClick={() => setQuantity(String(amount - 1))}>
                      <Icon name="minus" />
                    </Button>
                    <input
                      id="quantity"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      aria-invalid={validQuantity ? undefined : true}
                      aria-describedby={validQuantity ? undefined : "quantity-error"}
                      className="h-14 w-28 appearance-none border border-line-strong bg-surface text-center font-display text-3xl tabular-nums focus:border-accent aria-invalid:border-danger [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <Button variant="secondary" aria-label="Sumar uno" className="h-14! w-14 px-0!" onClick={() => setQuantity(String(validQuantity ? amount + 1 : 1))}>
                      <Icon name="plus" />
                    </Button>
                    <span className="text-sm text-fg-muted">und</span>
                  </div>
                  {!validQuantity && (
                    <p id="quantity-error" className="text-xs text-danger">
                      Escribe un número entero mayor que cero.
                    </p>
                  )}
                </div>
                <div className="max-w-sm space-y-3">
                  <TextField id="date" label="Entrega" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                  <div className="flex flex-wrap gap-2">
                    {terms.map(([label, days]) => (
                      <button
                        key={days}
                        type="button"
                        aria-pressed={date !== "" && date === inDays(days)}
                        onClick={() => setDate(inDays(days))}
                        className="border border-line px-3 py-2 text-xs font-semibold transition-colors duration-300 hover:border-line-strong aria-pressed:border-primary aria-pressed:bg-accent-soft"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="border border-line">
                <div className="flex items-center gap-4 bg-linen p-5">
                  <Icon name={icon} className="size-12 text-accent" />
                  <p className="font-display text-2xl">{product}</p>
                </div>
                <dl className="grid grid-cols-2 divide-x divide-line border-t border-line">
                  {[
                    ["Cantidad", `${quantity} und`],
                    ["Entrega", formatDate(date)],
                  ].map(([term, value]) => (
                    <div key={term} className="min-w-0 p-4 sm:p-5">
                      <dt className="text-xs text-fg-muted">{term}</dt>
                      <dd className="mt-1 font-display text-xl tabular-nums sm:text-2xl">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>

          <div className="mt-8 flex justify-between border-t border-line pt-5">
            <Button variant="ghost" onClick={() => setStep(step - 1)} className={step === 0 ? "invisible" : ""}>
              Atrás
            </Button>
            <Button type="submit" icon="arrow" disabled={!canContinue}>
              {step === steps.length - 1 ? "Crear orden" : "Continuar"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
