import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Notas de crédito de fornecedores",
  enums: {
    status: {
      draft: "Rascunho",
      posted: "Lançada",
      voided: "Anulada",
    },
    allocationKind: {
      bill: "Abatida na fatura",
      refund: "Reembolso",
    },
  },
};
