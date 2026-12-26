import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Označiť vrátenie ako ochranné",
  description:
    "Vrátenia peňazí z panela poskytovateľa platieb sa počítajú ako ochrana pred podvodom, nie ako vrátenia zákazníkom.",
  payments: "ID platieb",
  reason: "Interný dôvod",
  save: "Označiť ako ochranné",
  saved: "Vrátenia označené ako ochranné.",
  marked: "Novo označené",
  alreadyMarked: "Už označené",
  errors: {
    forbidden: "Vyžaduje sa prístup správcu.",
    missing: "Pre tieto platby neexistuje dokončené vrátenie.",
    validation:
      "Zadaj 1 až 50 ID platieb oddelených medzerou alebo čiarkou a dôvod.",
    failed: "Vrátenia sa nepodarilo označiť.",
  },
};
