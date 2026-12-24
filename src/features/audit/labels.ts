export const actions: Record<string, string> = {
  "order.add": "Creó una orden",
  "order.update": "Editó una orden",
  "order.status": "Cambió el estado de una orden",
  "order.remove": "Eliminó una orden",
  "plan.set": "Programó una orden",
  "plan.remove": "Quitó una fecha",
  "material.add": "Creó un material",
  "material.update": "Editó un material",
  "material.remove": "Eliminó un material",
  "material.enter": "Registró una entrada",
  "finished.receive": "Ingresó un producto",
  "finished.update": "Editó un terminado",
  "finished.remove": "Eliminó un terminado",
  "resource.add": "Agregó un recurso",
  "resource.rename": "Renombró un recurso",
  "resource.remove": "Eliminó un recurso",
  "assignment.add": "Asignó recursos",
  "assignment.update": "Editó una asignación",
  "assignment.remove": "Quitó una asignación",
  "supplier.add": "Creó un proveedor",
  "supplier.update": "Editó un proveedor",
  "supplier.remove": "Eliminó un proveedor",
  "report.generate": "Generó un reporte",
  "report.remove": "Eliminó un reporte",
  "user.create": "Creó un usuario",
  "user.update": "Editó un usuario",
  "user.remove": "Eliminó un usuario",
  "data.seed": "Cargó datos de ejemplo",
  "comment.add": "Comentó una orden",
  "comment.remove": "Eliminó un comentario",
};

export const tables: Record<string, string> = {
  orders: "Orden", materials: "Material", people: "Persona", machines: "Máquina", assignments: "Asignación",
  schedule: "Calendario", finished: "Terminado", suppliers: "Proveedor", reports: "Reporte", users: "Usuario", comments: "Comentario",
};

export const fields: Record<string, string> = {
  code: "orden", product: "producto", quantity: "cantidad", due: "entrega", status: "estado", name: "nombre",
  unit: "unidad", minimum: "mínimo", person: "persona", machine: "máquina", date: "fecha", contact: "contacto",
  phone: "teléfono", email: "correo", supplies: "suministra", role: "rol", type: "tipo", from: "desde", to: "hasta",
  password: "contraseña", author: "autor", text: "texto",
};
