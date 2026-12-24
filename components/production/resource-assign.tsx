"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SelectField } from "@/components/ui/field";
import type { Order } from "./data";

const people = ["Ana Peralta", "Luis Gómez", "María Santos"];
const machines = ["Sierra de mesa", "Cepilladora", "Lijadora"];

/** Historia 6: orden → recurso → confirmar. Lo ocupado no se puede elegir. */
export function ResourceAssign({ orders, onSaved }: { orders: Order[]; onSaved: (message: string) => void }) {
  const [code, setCode] = useState("");
  const [person, setPerson] = useState("");
  const [machine, setMachine] = useState("");
  const [busy, setBusy] = useState<Record<string, string>>({ "Luis Gómez": "OP-0142", "Sierra de mesa": "OP-0142" });

  const options = (names: string[]) =>
    names.map((name) => ({
      value: name,
      label: busy[name] ? `${name} · ocupado en ${busy[name]}` : name,
      disabled: name in busy,
    }));

  return (
    <Card>
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!code || !person || !machine) return;
          setBusy({ ...busy, [person]: code, [machine]: code });
          onSaved(`${person} y ${machine.toLowerCase()} asignados a ${code}`);
          setCode("");
          setPerson("");
          setMachine("");
        }}
      >
        <SelectField
          id="assign-order"
          label="Orden"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          options={orders
            .filter((order) => order.status !== "done")
            .map((order) => ({ value: order.code, label: `${order.code} · ${order.product}` }))}
        />
        <SelectField id="assign-person" label="Persona" value={person} onChange={(e) => setPerson(e.target.value)} options={options(people)} />
        <SelectField id="assign-machine" label="Máquina" value={machine} onChange={(e) => setMachine(e.target.value)} options={options(machines)} />
        <Button type="submit" disabled={!code || !person || !machine}>
          Asignar
        </Button>
      </form>
    </Card>
  );
}
