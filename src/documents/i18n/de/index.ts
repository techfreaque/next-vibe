import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Dokumente",
  enums: {
    recordType: {
      invoice: "Rechnung",
      estimate: "Angebot",
      bill: "Eingangsrechnung",
      salesOrder: "Auftrag",
      purchaseOrder: "Bestellung",
      journalEntry: "Buchungssatz",
      product: "Produkt",
      contact: "Kontakt",
      bankStatementLine: "Kontoauszugsposition",
    },
  },
};
