import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    noCompany:
      "Conto ricavi e centro di costo richiedono un documento intestato a un'azienda.",
    revenueAccount:
      "Scegli un conto ricavi attivo e movimentabile di questa azienda.",
    dimension:
      "Scegli un centro di costo o una commessa attiva di questa azienda.",
    product: "Scegli un prodotto dalla lista di questa società.",
    noPrice: "«{{item}}» non ha ancora un prezzo. Inseriscine uno.",
    amount: "Controlla quantità e prezzo di questa riga.",
  },
};
