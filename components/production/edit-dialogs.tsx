"use client";

import { useState } from "react";
import { NumberField, SelectField, TextField } from "@/components/ui/field";
import { FormDialog } from "@/components/ui/form-dialog";
import { products, type Order } from "./data";
import { useMaterialForm } from "./material-form";
import { useWorkshop, type ResourceKind } from "./store";

/* Un diálogo por cada cosa que se puede crear. Todos se montan solo mientras se edita. */

type Props = { onClose: () => void };

const positive = (value: string) => Number.isInteger(Number(value)) && Number(value) > 0;
const asOptions = (values: string[]) => values.map((value) => ({ value, label: value }));

export function EditOrder({ order, onClose }: Props & { order: Order }) {
  const { updateOrder, show } = useWorkshop();
  const [product, setProduct] = useState(order.product);
  const [quantity, setQuantity] = useState(String(order.quantity));
  const [due, setDue] = useState(order.due);

  return (
    <FormDialog
      title={`Editar ${order.code}`}
      valid={positive(quantity) && due !== ""}
      onClose={onClose}
      onSave={() => {
        updateOrder(order.code, { product, quantity: Number(quantity), due });
        show(`${order.code} actualizada`);
      }}
    >
      <SelectField id="edit-order-product" label="Producto" options={asOptions(products)} value={product} onChange={(e) => setProduct(e.target.value)} />
      <NumberField
        id="edit-order-quantity"
        label="Cantidad"
        unit="und"
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
        error={positive(quantity) ? undefined : "Escribe un número entero mayor que cero."}
      />
      <TextField id="edit-order-due" label="Entrega" type="date" value={due} onChange={(e) => setDue(e.target.value)} />
    </FormDialog>
  );
}

export function EditMaterial({ name, onClose }: Props & { name: string }) {
  const { stock, updateMaterial, show } = useWorkshop();
  const { fields, valid, material } = useMaterialForm(stock.find((item) => item.name === name));

  return (
    <FormDialog
      title={`Editar ${name}`}
      valid={valid}
      onClose={onClose}
      onSave={() => {
        updateMaterial(name, material);
        show(`${material.name} actualizado`);
      }}
    >
      {fields}
    </FormDialog>
  );
}

export function EditFinished({ code, onClose }: Props & { code: string }) {
  const { finished, orders, updateFinished, show } = useWorkshop();
  const [quantity, setQuantity] = useState(() => String(finished.find((item) => item.code === code)?.quantity ?? ""));
  const limit = orders.find((order) => order.code === code)?.quantity ?? Infinity;
  const valid = positive(quantity) && Number(quantity) <= limit;

  return (
    <FormDialog
      title={`Editar ${code}`}
      valid={valid}
      onClose={onClose}
      onSave={() => {
        updateFinished(code, Number(quantity));
        show(`${code} actualizado`);
      }}
    >
      <NumberField
        id="edit-finished-quantity"
        label="Cantidad en inventario"
        unit="und"
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
        error={valid ? undefined : limit === Infinity ? "Escribe un número mayor que cero." : `Escribe un número entre 1 y ${limit}.`}
      />
    </FormDialog>
  );
}

export function EditSchedule({ code, onClose }: Props & { code: string }) {
  const { planned, schedule, show } = useWorkshop();
  const [date, setDate] = useState(planned[code] ?? "");

  return (
    <FormDialog
      title={`Reprogramar ${code}`}
      valid={date !== ""}
      onClose={onClose}
      onSave={() => {
        schedule(code, date);
        show(`${code} reprogramada`);
      }}
    >
      <TextField id="edit-schedule-date" label="Fecha" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
    </FormDialog>
  );
}

/** Sin `person` crea una asignación; con `person` edita la suya. */
export function AssignmentDialog({ person = "", onClose }: Props & { person?: string }) {
  const { assignments, orders, people, machines, assign, updateAssignment, show } = useWorkshop();
  const current = assignments.find((item) => item.person === person);
  const [code, setCode] = useState(current?.code ?? "");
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

/** Sin `name` agrega una persona o máquina; con `name` la renombra. */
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
