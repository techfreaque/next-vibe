import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Dokumenty",
  enums: {
    recordType: {
      invoice: "Faktura",
      estimate: "Oferta",
      bill: "Faktura zakupowa",
      salesOrder: "Zamówienie sprzedaży",
      purchaseOrder: "Zamówienie zakupu",
      journalEntry: "Zapis księgowy",
      product: "Produkt",
      contact: "Kontakt",
      bankStatementLine: "Pozycja wyciągu bankowego",
    },
  },
};
