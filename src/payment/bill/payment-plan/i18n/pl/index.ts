import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Zaplanowane",
      overdue: "Po terminie",
      held: "Wstrzymane",
      inBatch: "W przelewach zbiorczych",
    },
    dateSource: {
      dueDate: "Termin płatności",
      discount: "Termin skonta",
      manual: "Ustawione ręcznie",
      billDate: "Data rachunku",
    },
  },
};
