import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Planejado",
      overdue: "Vencido",
      held: "Retido",
      inBatch: "Em um lote de pagamento",
    },
    dateSource: {
      dueDate: "Vencimento",
      discount: "Prazo do desconto",
      manual: "Definido manualmente",
      billDate: "Data da fatura",
    },
  },
};
