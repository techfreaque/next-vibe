import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Výdavky",
  enums: {
    reportStatus: {
      draft: "Koncept",
      submitted: "Odoslané",
      approved: "Schválené",
      refused: "Zamietnuté",
      posted: "Zaúčtované",
      paid: "Preplatené",
      cancelled: "Zrušené",
    },
    paidBy: {
      employee: "Zamestnanec (preplatiť)",
      company: "Firma",
    },
  },
};
