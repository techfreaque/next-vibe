import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Segna il rimborso come protettivo",
  description:
    "I rimborsi fatti dalla dashboard del fornitore di pagamento contano come protezione dalle frodi, non come rimborsi ai clienti.",
  payments: "ID pagamento",
  reason: "Motivo interno",
  save: "Segna come protettivo",
  saved: "Rimborsi segnati come protettivi.",
  marked: "Appena segnati",
  alreadyMarked: "Già segnati",
  errors: {
    forbidden: "Serve l'accesso da amministratore.",
    missing: "Nessun rimborso completato per questi pagamenti.",
    validation:
      "Inserisci da 1 a 50 ID pagamento separati da spazi o virgole e un motivo.",
    failed: "Non è stato possibile segnare i rimborsi.",
  },
};
