import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Documenti",
  enums: {
    recordType: {
      invoice: "Fattura",
      estimate: "Preventivo",
      bill: "Fattura fornitore",
      salesOrder: "Ordine di vendita",
      purchaseOrder: "Ordine di acquisto",
      journalEntry: "Registrazione contabile",
      product: "Prodotto",
      contact: "Contatto",
      bankStatementLine: "Riga dell'estratto conto",
    },
  },
};
