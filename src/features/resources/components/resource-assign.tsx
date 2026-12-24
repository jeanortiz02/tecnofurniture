"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { SelectField } from "@/shared/ui/field";
import type { Order } from "@/features/workshop/data";
import { useWorkshop } from "@/features/workshop/store";

/** Historia 6: orden → recurso → confirmar. Lo ocupado no se puede elegir. */
export function ResourceAssign({ orders, onSaved }: { orders: Order[]; onSaved: (message: string) => void }) {
  const [code, setCode] = useState("");
  const [person, setPerson] = useState("");
  const [machine, setMachine] = useState("");
  const { assignments, assign, people, machines } = useWorkshop();
  const busy: Record<string, string> = Object.fromEntries(
    assignments.flatMap((item) => [
      [item.person, item.code],
      [item.machine, item.code],
    ]),
  );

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
          assign({ code, person, machine });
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
