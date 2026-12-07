import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Despesas",
  enums: {
    reportStatus: {
      draft: "Rascunho",
      submitted: "Enviado",
      approved: "Aprovado",
      refused: "Recusado",
      posted: "Lançado",
      paid: "Reembolsado",
      cancelled: "Cancelado",
    },
    paidBy: {
      employee: "Funcionário (a reembolsar)",
      company: "Empresa",
    },
  },
};
