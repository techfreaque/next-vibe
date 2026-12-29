import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Disiscrivi una persona dalla newsletter",
  description:
    "Inserisci un indirizzo email per trovare l’iscrizione. L’annullamento non invia notifiche.",
  failed: "Non è stato possibile annullare l’iscrizione.",
  missing:
    "Nessuna iscrizione corrisponde a questo indirizzo. Controlla di averlo scritto correttamente e riprova.",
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
    match: "Iscrizione trovata",
    name: "Nome",
    removing: "Annullamento in corso…",
    check: "Cerca iscrizione",
    checking: "Controllo dell’iscrizione…",
    confirm: "Annulla l’iscrizione",
    cancel: "Annulla",
    eligible: "Controlla l’indirizzo prima di annullare l’iscrizione.",
    alreadyRemoved: "Questo indirizzo è già stato rimosso dalla lista",
    confirmAddress:
      "Annullare l’iscrizione di {{email}} senza inviare una notifica?",
    verifyAgain:
      "Controlla di nuovo questo indirizzo prima di annullare l’iscrizione.",
  },
};
