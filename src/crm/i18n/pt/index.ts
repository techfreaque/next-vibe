import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "CRM",
  enums: {
    opportunityStatus: {
      open: "Aberta",
      won: "Ganha",
      lost: "Perdida",
    },
    activityKind: {
      call: "Ligação",
      email: "E-mail",
      meeting: "Reunião",
      todo: "Tarefa",
    },
  },
  stages: {
    new: "Nova",
    qualified: "Qualificada",
    proposal: "Proposta enviada",
    negotiation: "Negociação",
    won: "Ganha",
  },
};
