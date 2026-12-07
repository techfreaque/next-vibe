import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pracownicy",
  enums: {
    employmentType: {
      fullTime: "Pełny etat",
      partTime: "Niepełny etat",
      contractor: "Współpracownik B2B",
      intern: "Stażysta",
    },
    timeOffUnit: {
      days: "Dni",
      hours: "Godziny",
    },
    timeOffStatus: {
      draft: "Szkic",
      submitted: "Czeka na akceptację",
      approved: "Zatwierdzony",
      refused: "Odrzucony",
      cancelled: "Anulowany",
    },
  },
};
