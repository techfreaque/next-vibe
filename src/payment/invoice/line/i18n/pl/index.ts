import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    noCompany:
      "Konto przychodów i wymiar analityczny wymagają dokumentu przypisanego do firmy.",
    revenueAccount:
      "Wybierz aktywne konto przychodów tej firmy, na którym można księgować.",
    dimension:
      "Wybierz aktywny wymiar analityczny tej firmy (MPK lub projekt).",
  },
};
