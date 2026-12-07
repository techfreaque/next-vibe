import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Wydatki",
  enums: {
    reportStatus: {
      draft: "Szkic",
      submitted: "Złożony",
      approved: "Zatwierdzony",
      refused: "Odrzucony",
      posted: "Zaksięgowany",
      paid: "Zwrócony",
      cancelled: "Anulowany",
    },
    paidBy: {
      employee: "Pracownik (do zwrotu)",
      company: "Firma",
    },
  },
};
