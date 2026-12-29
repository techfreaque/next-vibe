import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    noCompany:
      "Výnosový účet a analytická dimenzia vyžadujú doklad priradený k firme.",
    revenueAccount:
      "Vyberte aktívny výnosový účet tejto firmy, na ktorý sa dá účtovať.",
    dimension: "Vyberte aktívne nákladové stredisko alebo projekt tejto firmy.",
    product: "Vyberte produkt zo zoznamu tejto firmy.",
    noPrice: "„{{item}}“ ešte nemá cenu. Zadajte ju.",
    amount: "Skontrolujte množstvo a cenu tejto položky.",
  },
};
