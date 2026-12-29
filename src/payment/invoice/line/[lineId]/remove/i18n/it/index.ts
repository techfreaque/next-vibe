import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Fatturazione",
  tags: {
    payment: "pagamento",
    invoice: "fattura",
    lines: "linee",
  },
  post: {
    title: "Rimuovi riga dalla fattura",
    titleShort: "Rimuovi riga",
    description: "Rimuovi una riga dalla bozza di fattura.",
    form: {
      title: "Rimuovi riga",
      description: "Rimuove definitivamente questa riga dalla fattura",
    },
    response: {
      invoiceId: "Fattura",
      success: "Riga rimossa",
      message: "Messaggio di stato",
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      validation: {
        title: "Errore di convalida",
        description: "Parametri non validi",
      },
      server: {
        title: "Errore del server",
        description: "Si è verificato un errore interno del server",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore sconosciuto",
      },
      network: {
        title: "Errore di rete",
        description: "Si è verificato un errore di rete",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Accesso non consentito",
      },
      notFound: {
        title: "Non trovato",
        description: "Riga non trovata",
      },
      conflict: {
        title: "Conflitto",
        description: "Puoi rimuovere righe solo dalle bozze",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono modifiche non salvate",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Riga rimossa dalla fattura",
    },
  },
  lineId: {
    label: "ID riga",
    description: "ID della riga da rimuovere",
    placeholder: "Inserisci l’ID riga",
  },
  widget: {
    lineActions: "Azioni",
    remove: "Rimuovi",
    removeNamed: "Rimuovi la riga {{description}}",
    cancel: "Annulla",
    lineTotal: "Totale riga",
    back: "Indietro",
    submit: "Rimuovi riga",
    warning: "La riga verrà rimossa definitivamente dalla fattura.",
    confirm: "Rimuovi riga",
    removed: "Riga rimossa",
  },
};
