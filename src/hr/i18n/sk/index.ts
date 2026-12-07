import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Zamestnanci",
  enums: {
    employmentType: {
      fullTime: "Plný úväzok",
      partTime: "Čiastočný úväzok",
      contractor: "Externý spolupracovník",
      intern: "Stážista",
    },
    timeOffUnit: {
      days: "Dni",
      hours: "Hodiny",
    },
    timeOffStatus: {
      draft: "Koncept",
      submitted: "Čaká na schválenie",
      approved: "Schválená",
      refused: "Zamietnutá",
      cancelled: "Zrušená",
    },
  },
};
