import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Preventivi",
  tags: { payment: "pagamento", estimate: "preventivo" },
  post: {
    title: "Registra il rifiuto del preventivo",
    titleShort: "Registra rifiuto",
    description: "Indica che il cliente ha rifiutato il preventivo.",
    form: {
      title: "Registra il rifiuto del preventivo",
      description: "Indica che il cliente ha rifiutato il preventivo.",
    },
    response: {
      success: "Preventivo rifiutato",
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
      title: "Preventivo rifiutato",
      description: "Il rifiuto del cliente è stato registrato.",
    },
  },
  estimateId: {
    label: "ID del preventivo",
    description: "Preventivo di cui vuoi registrare il rifiuto.",
  },
  widget: {
    loading: "Caricamento del preventivo",
    unavailable: "Solo i preventivi inviati possono essere rifiutati.",
    total: "Totale",
    back: "Indietro",
    submit: "Registra rifiuto",
    declined: "Preventivo contrassegnato come rifiutato.",
    confirmTitle: "Vuoi registrare il rifiuto del preventivo?",
    confirmDescription:
      "Il preventivo risulterà rifiutato. L'operazione è definitiva.",
    confirmButton: "Registra rifiuto",
    cancelButton: "Annulla",
  },
};
