import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Planificado",
      overdue: "Vencido",
      held: "Retenido",
      inBatch: "En una remesa de pagos",
    },
    dateSource: {
      dueDate: "Vencimiento",
      discount: "Fin del descuento",
      manual: "Fijado a mano",
      billDate: "Fecha de factura",
    },
  },
};
