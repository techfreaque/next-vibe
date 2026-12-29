import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pagamento",
    dashboard: "cruscotto",
  },
  title: "Documenti commerciali",
  get: {
    title: "Riepilogo pagamenti",
    titleShort: "Dashboard",
    description:
      "Consulta le fatture emesse, le fatture fornitori e i pagamenti",
    companyId: {
      label: "Azienda",
      description: "Azienda che vuoi consultare",
    },
    period: "Periodo",
    noCompany:
      "Non fai ancora parte di alcuna azienda. Creane una o chiedi un invito.",
    actions: {
      newQuote: "Nuovo preventivo",
      newInvoice: "Nuova fattura",
    },
    links: {
      invoices: "Fatture emesse",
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
        description: "Devi far parte di questa azienda",
      },
      notFound: {
        title: "Non trovato",
        description: "Azienda non trovata",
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
        description: "Ci sono modifiche non salvate",
      },
      conflict: {
        title: "Conflitto",
        description: "Si è verificato un conflitto",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Riepilogo pagamenti caricato",
    },
  },
};
