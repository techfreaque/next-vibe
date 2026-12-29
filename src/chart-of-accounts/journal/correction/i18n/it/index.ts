import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  action: "Correggi",
  reverseOnly: "Solo storno",
  hintTitle: "Importo o conto sbagliato?",
  hint: "Correggi la registrazione: la vecchia viene stornata e quella giusta registrata in un solo passaggio.",
  corrected: "Corretta",
  corrects: "Sostituisce",
  correctedBy: "Sostituita da",
  previousAmount: "Prima {{amount}}",
  errors: {
    notFound: "Questa registrazione non esiste.",
    alreadyCorrected:
      "Questa registrazione è già stata corretta con {{number}}. Correggi quella.",
    ownedElsewhere:
      "Questa registrazione viene da un'altra parte, per esempio da una fattura, dalla banca o da un prestito. Modificala lì.",
  },
};
