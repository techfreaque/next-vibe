import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pagamento",
    dashboard: "cruscotto",
  },
  title: "Documenti commerciali",
  get: {
    title: "Dashboard di pagamento",
    titleShort: "Dashboard",
    description:
      "Panoramica delle fatture, delle fatture e dell'attività di pagamento",
    companyId: {
      label: "Azienda",
      description: "La società per mostrare i dati del cruscotto per",
    },
    period: "Periodo",
    noCompany:
      "Non fa ancora parte di nessuna azienda. Ne crei una o chieda un invito.",
    actions: {
      newQuote: "Nuovo preventivo",
      newInvoice: "Nuova fattura",
    },
    links: {
      invoices: "Tutte le fatture",
      quotes: "Preventivi",
      bills: "Fatture fornitori",
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Parametri della richiesta non validi",
      },
      network: {
        title: "Errore di rete",
        description: "Errore di connessione di rete",
      },
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Deve essere un membro di questa azienda",
      },
      notFound: {
        title: "Non trovato",
        description: "Società non trovata",
      },
      server: {
        title: "Errore del server",
        description: "Si è verificato un errore interno del server",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore sconosciuto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono cambiamenti non rilevati",
      },
      conflict: {
        title: "Conflitto",
        description: "Si è verificato un conflitto",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Dati di Dashboard caricato",
    },
  },
};
