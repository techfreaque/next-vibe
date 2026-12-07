import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Gastos",
  enums: {
    reportStatus: {
      draft: "Borrador",
      submitted: "Enviado",
      approved: "Aprobado",
      refused: "Rechazado",
      posted: "Contabilizado",
      paid: "Reembolsado",
      cancelled: "Cancelado",
    },
    paidBy: {
      employee: "Empleado (a reembolsar)",
      company: "Empresa",
    },
  },
};
