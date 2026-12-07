import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Documents",
  enums: {
    recordType: {
      invoice: "Facture",
      estimate: "Devis",
      bill: "Facture fournisseur",
      salesOrder: "Commande client",
      purchaseOrder: "Commande fournisseur",
      journalEntry: "Écriture comptable",
      product: "Article",
      contact: "Contact",
      bankStatementLine: "Ligne de relevé bancaire",
    },
  },
};
