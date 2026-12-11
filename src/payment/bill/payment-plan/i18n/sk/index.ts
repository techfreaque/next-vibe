import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Naplánované",
      overdue: "Po splatnosti",
      held: "Pozastavené",
      inBatch: "V platobnej dávke",
    },
    dateSource: {
      dueDate: "Splatnosť",
      discount: "Lehota skonta",
      manual: "Nastavené ručne",
      billDate: "Dátum faktúry",
    },
  },
};
