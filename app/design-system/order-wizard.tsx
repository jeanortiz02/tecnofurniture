"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { Stepper } from "@/components/ui/stepper";

const steps = ["Producto", "Cantidad", "Confirmar"];
const products = ["Mesa de comedor", "Silla", "Armario", "Cama"];

export function OrderWizard() {
  const [step, setStep] = useState(0);
  const [product, setProduct] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [date, setDate] = useState("");
  const [done, setDone] = useState(false);

  const validQuantity = Number.isInteger(Number(quantity)) && Number(quantity) > 0;
  const canContinue = step === 0 ? product !== "" : step === 1 ? validQuantity && date !== "" : true;

  function reset() {
    setStep(0);
    setProduct("");
    setQuantity("1");
    setDate("");
    setDone(false);
  }

  if (done) {
    return (
      <div className="glass mx-auto max-w-xl animate-rise space-y-4 p-5 py-12 text-center">
        <span className="mx-auto grid size-14 place-items-center bg-success-soft text-success">
          <Icon name="check" className="size-7" />
        </span>
        <p role="status" className="font-display text-2xl">Orden creada</p>
        <p className="text-sm text-fg-muted">
          {quantity} × {product}
        </p>
        <Button variant="secondary" onClick={reset}>Crear otra</Button>
      </div>
    );
  }

  return (
    <div className="glass mx-auto max-w-xl space-y-6 p-5 sm:p-8">
      <Stepper steps={steps} current={step} />
      <form
        className="space-y-6"
        onSubmit={(event) => {
          event.preventDefault();
          if (!canContinue) return;
          if (step < steps.length - 1) setStep(step + 1);
          else setDone(true);
        }}
      >
        <div key={step} className="min-h-44 animate-rise">
          {step === 0 && (
            <fieldset>
              <legend className="mb-3 font-display text-xl">¿Qué vas a fabricar?</legend>
              <div className="grid grid-cols-2 gap-3">
                {products.map((name) => (
                  <label
                    key={name}
                    className="cursor-pointer border border-line p-4 text-sm font-semibold transition-all duration-300 ease-calm hover:border-line-strong has-checked:border-primary has-checked:bg-accent-soft has-focus-visible:outline-2 has-focus-visible:outline-accent"
                  >
                    <input
                      type="radio"
                      name="product"
                      className="sr-only"
                      checked={product === name}
                      onChange={() => setProduct(name)}
                    />
                    {name}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {step === 1 && (
            <div className="space-y-4">
              <TextField
                id="quantity"
                label="Cantidad"
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                error={validQuantity ? undefined : "Escribe un número mayor que cero."}
              />
              <TextField id="date" label="Entrega" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          )}
          {step === 2 && (
            <dl className="divide-y divide-line">
              {[
                ["Producto", product],
                ["Cantidad", quantity],
                ["Entrega", date.split("-").reverse().join("/")],
              ].map(([term, value]) => (
                <div key={term} className="flex justify-between py-3 text-sm">
                  <dt className="text-fg-muted">{term}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <div className="flex justify-between">
          <Button variant="ghost" onClick={() => setStep(step - 1)} className={step === 0 ? "invisible" : ""}>
            Atrás
          </Button>
          <Button type="submit" icon="arrow" disabled={!canContinue}>
            {step === steps.length - 1 ? "Crear orden" : "Continuar"}
          </Button>
        </div>
      </form>
    </div>
  );
}
