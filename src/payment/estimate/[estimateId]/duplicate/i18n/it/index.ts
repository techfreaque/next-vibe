import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Preventivi",
  tags: { payment: "pagamento", estimate: "preventivo" },
  post: {
    title: "Duplica preventivo",
    titleShort: "Duplica preventivo",
    description: "Crea una nuova bozza a partire da questo preventivo.",
    form: {
      title: "Duplica preventivo",
      description: "Crea una nuova bozza a partire da questo preventivo.",
    },
    response: {
      success: "Operazione riuscita",
      message: "Messaggio di stato",
      newEstimateId: "ID del nuovo preventivo",
      estimateNumber: "Nuovo numero di preventivo",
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
      notFound: { title: "Non trovato", description: "Stima non trovata" },
      conflict: {
        title: "Conflitto",
        description: "L'azione non è disponibile nello stato attuale",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono modifiche non salvate",
      },
    },
    success: {
      title: "Preventivo duplicato",
      description: "È stata creata una nuova bozza di preventivo.",
    },
  },
  estimateId: {
    label: "ID del preventivo",
    description: "Preventivo da duplicare.",
  },
  widget: {
    cancel: "Annulla",
    loading: "Caricamento del preventivo",
    total: "Totale",
    created: "Bozza {{number}} creata con le stesse righe.",
    back: "Indietro",
    submit: "Duplica preventivo",
    viewDuplicate: "Apri la copia",
    duplicateNote:
      "La nuova bozza avrà le stesse righe e gli stessi dati del preventivo originale.",
  },
};
