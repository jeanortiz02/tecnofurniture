"use client";

import { useState } from "react";
import { TextField } from "@/shared/ui/field";
import { FormDialog } from "@/shared/ui/form-dialog";
import { useWorkshop } from "@/features/workshop/store";

type Props = { onClose: () => void };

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
