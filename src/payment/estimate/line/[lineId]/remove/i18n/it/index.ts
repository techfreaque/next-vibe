import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Preventivi",
  tags: { payment: "pagamento", estimate: "preventivo", lines: "righe" },
  post: {
    title: "Rimuovi riga dal preventivo",
    titleShort: "Rimuovi riga",
    description: "Rimuovi una riga da un preventivo in bozza.",
    form: {
      title: "Rimuovi riga dal preventivo",
      description: "Rimuovi questa riga dal preventivo.",
    },
    response: {
      estimateId: "Preventivo",
      success: "Operazione riuscita",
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
        description: "Errore del server interno",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore sconosciuto",
      },
      network: {
        title: "Errore di rete",
        description: "Si è verificato un errore di rete",
      },
      forbidden: { title: "Accesso negato", description: "Accesso negato" },
      notFound: {
        title: "Non trovato",
        description: "Riga del preventivo non trovata.",
      },
      conflict: {
        title: "Conflitto",
        description: "Puoi rimuovere righe solo da un preventivo in bozza.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono modifiche non salvate",
      },
    },
    success: {
      title: "Riga rimossa",
      description: "Riga rimossa dal preventivo.",
    },
  },
  lineId: {
    label: "ID della riga",
    description: "Riga da rimuovere.",
  },
  widget: {
    lineTotal: "Totale riga",
    back: "Indietro",
    submit: "Rimuovi riga",
    removed: "Riga rimossa dal preventivo.",
    confirmTitle: "Vuoi rimuovere questa riga?",
    confirmDescription:
      "La riga verrà eliminata dal preventivo e i totali verranno ricalcolati.",
    confirmButton: "Rimuovi",
    cancelButton: "Annulla",
  },
};
