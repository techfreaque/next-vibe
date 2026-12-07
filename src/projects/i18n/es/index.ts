import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Proyectos",
  enums: {
    projectStatus: {
      active: "Activo",
      onHold: "En pausa",
      done: "Terminado",
      cancelled: "Cancelado",
    },
    billingMode: {
      nonBillable: "No facturable",
      timeAndMaterials: "Por horas",
      fixedPrice: "Precio cerrado",
    },
    taskStatus: {
      todo: "Pendiente",
      inProgress: "En curso",
      review: "En revisión",
      done: "Hecha",
      cancelled: "Cancelada",
    },
  },
};
