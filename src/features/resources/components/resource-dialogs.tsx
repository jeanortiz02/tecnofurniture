"use client";

import { useState } from "react";
import { SelectField, TextField } from "@/shared/ui/field";
import { FormDialog } from "@/shared/ui/form-dialog";
import { useWorkshop, type ResourceKind } from "@/features/workshop/store";

type Props = { onClose: () => void };

export function AssignmentDialog({ person = "", code: preselected = "", onClose }: Props & { person?: string; code?: string }) {
  const { assignments, orders, people, machines, assign, updateAssignment, show } = useWorkshop();
  const current = assignments.find((item) => item.person === person);
  const [code, setCode] = useState(current?.code ?? preselected);
  const [nextPerson, setNextPerson] = useState(person);
  const [machine, setMachine] = useState(current?.machine ?? "");

  // Lo que ocupan las demás asignaciones no se puede elegir.
  const others = assignments.filter((item) => item.person !== person);
  const options = (names: string[], key: "person" | "machine") =>
    names.map((name) => {
      const busy = others.find((item) => item[key] === name);
      return { value: name, label: busy ? `${name} · ocupado en ${busy.code}` : name, disabled: Boolean(busy) };
    });

  return (
    <FormDialog
      title={current ? "Editar asignación" : "Asignar a una orden"}
      submitLabel={current ? "Guardar cambios" : "Asignar"}
      valid={code !== "" && nextPerson !== "" && machine !== ""}
      onClose={onClose}
      onSave={() => {
        const entry = { code, person: nextPerson, machine };
        if (current) updateAssignment(person, entry);
        else assign(entry);
        show(current ? "Asignación actualizada" : `${nextPerson} asignado a ${code}`);
      }}
    >
      <SelectField
        id="edit-assign-order"
        label="Orden"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        options={orders.filter((order) => order.status !== "done").map((order) => ({ value: order.code, label: `${order.code} · ${order.product}` }))}
      />
      <SelectField id="edit-assign-person" label="Persona" value={nextPerson} onChange={(e) => setNextPerson(e.target.value)} options={options(people, "person")} />
      <SelectField id="edit-assign-machine" label="Máquina" value={machine} onChange={(e) => setMachine(e.target.value)} options={options(machines, "machine")} />
    </FormDialog>
  );
}

export function ResourceDialog({ kind, name = "", onClose }: Props & { kind: ResourceKind; name?: string }) {
  const { people, machines, addResource, renameResource, show } = useWorkshop();
  const [value, setValue] = useState(name);
  const noun = kind === "person" ? "persona" : "máquina";

  const clean = value.trim().replace(/\s+/g, " ");
  const names = kind === "person" ? people : machines;
  const repeated = names.some((item) => item !== name && item.toLowerCase() === clean.toLowerCase());

  return (
    <FormDialog
      title={name ? `Editar ${noun}` : `Agregar ${noun}`}
      submitLabel={name ? "Guardar cambios" : "Agregar"}
      valid={clean !== "" && !repeated}
      onClose={onClose}
      onSave={() => {
        if (name) renameResource(kind, name, clean);
        else addResource(kind, clean);
        show(name ? `${clean}: cambios guardados` : `${clean} agregado`);
      }}
    >
      <TextField
        id="resource-name"
        label="Nombre"
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        error={repeated ? `Ya existe una ${noun} con ese nombre.` : undefined}
      />
    </FormDialog>
  );
}
