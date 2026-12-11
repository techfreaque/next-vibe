import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Pianificato",
      overdue: "Scaduto",
      held: "Sospeso",
      inBatch: "In un lotto di pagamento",
    },
    dateSource: {
      dueDate: "Scadenza",
      discount: "Termine dello sconto",
      manual: "Impostato a mano",
      billDate: "Data fattura",
    },
  },
};
