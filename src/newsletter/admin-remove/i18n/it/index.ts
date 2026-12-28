import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Annulla l’iscrizione alla newsletter",
  description:
    "Annulla l’iscrizione di un indirizzo senza inviare una notifica.",
  failed: "Non è stato possibile annullare l’iscrizione.",
  missing: "Iscrizione non trovata.",
  complete: "Verifica della disiscrizione completata.",
  email: "Email dell’iscritto",
  emailRequired: "Inserisci l’indirizzo email dell’iscritto.",
  subscriptionId: "ID iscrizione",
  dryRun: "Simulazione",
  dryRunHelp:
    "Verifica l’esito della disiscrizione senza modificare l’iscrizione.",
  wouldRemove: "Da disiscrivere",
  removed: "Disiscritto",
  widget: {
    check: "Controlla l’iscrizione",
    checking: "Controllo dell’iscrizione…",
    confirm: "Annulla l’iscrizione",
    cancel: "Annulla",
    eligible: "Puoi annullare l’iscrizione per questo indirizzo",
    alreadyRemoved: "Questo indirizzo è già stato rimosso dalla lista",
    confirmAddress:
      "Annullare l’iscrizione di {{email}} senza inviare una notifica?",
    verifyAgain:
      "Controlla di nuovo questo indirizzo prima di annullare l’iscrizione.",
  },
};
