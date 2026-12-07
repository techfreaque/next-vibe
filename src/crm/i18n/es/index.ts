import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "CRM",
  enums: {
    opportunityStatus: {
      open: "Abierta",
      won: "Ganada",
      lost: "Perdida",
    },
    activityKind: {
      call: "Llamada",
      email: "Correo",
      meeting: "Reunión",
      todo: "Tarea",
    },
  },
  stages: {
    new: "Nueva",
    qualified: "Cualificada",
    proposal: "Presupuesto enviado",
    negotiation: "Negociación",
    won: "Ganada",
  },
};
