import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Luogo e contratto",
  description:
    "Annota dove un fornitore tratta i dati e se è firmato un contratto per il trattamento. Sono indicazioni tue.",
  hint: "Scrivi ciò che il fornitore ti ha confermato per iscritto. Qui nulla viene verificato o compilato al posto tuo.",
  submit: "Salva",
  saved: "Salvato.",
  provider: "Fornitore",
  providerHint:
    "Impostazione della chiave, come OPENROUTER_API_KEY, o l'id di un server proprio.",
  country: "Paese in cui vengono trattati i dati",
  notEntered: "Non indicato",
  agreement: "Contratto per il trattamento dei dati",
  agreementStates: {
    none: "Nessuno",
    requested: "Richiesto",
    signed: "Firmato",
  },
  agreementShort: {
    none: "Nessun contratto per il trattamento",
    requested: "Contratto per il trattamento richiesto",
    signed: "Contratto per il trattamento firmato",
    signedOn: "Contratto per il trattamento firmato il {{date}}",
  },
  agreementDate: "Firmato il",
  agreementUrl: "Link al contratto",
  agreementUrlHint: "Dove lo conserva la tua organizzazione.",
  note: "Nota",
  noteHint: "Ad esempio un referente o la fine del contratto.",
  openAgreement: "Apri il contratto",
  edit: "Luogo e contratto",
  back: "Indietro",
  errors: {
    invalid: "Controlla i dati inseriti.",
    failed: "Impossibile salvare le indicazioni. Riprova.",
    adminsOnly: "Solo gli amministratori possono modificarlo.",
    unknownProvider: "Questo fornitore qui non esiste.",
    unsaved: "Ci sono modifiche non salvate.",
  },
};
