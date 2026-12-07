import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Dokumenty",
  enums: {
    recordType: {
      invoice: "Faktúra",
      estimate: "Cenová ponuka",
      bill: "Došlá faktúra",
      salesOrder: "Objednávka od zákazníka",
      purchaseOrder: "Objednávka u dodávateľa",
      journalEntry: "Účtovný zápis",
      product: "Produkt",
      contact: "Kontakt",
      bankStatementLine: "Položka bankového výpisu",
    },
  },
};
