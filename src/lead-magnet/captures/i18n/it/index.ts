import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  list: {
    title: "Contatti acquisiti",
    titleShort: "Contatti acquisiti",
    description: "Tutte le persone che hanno compilato il tuo modulo contatti",
    tag: "lead-magnet-captures",
    response: {
      items: "Contatti",
      total: "Totale",
      page: "Pagina",
      pageSize: "Elementi per pagina",
    },
    success: {
      title: "Contatti caricati",
      description: "I tuoi contatti acquisiti",
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Controlla i dati inseriti",
      },
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      forbidden: { title: "Accesso negato", description: "Accesso negato" },
      notFound: {
        title: "Non trovato",
        description: "Nessun contatto trovato",
      },
      conflict: {
        title: "Conflitto",
        description: "Si è verificato un conflitto",
      },
      network: {
        title: "Errore di rete",
        description: "Si è verificato un errore di rete",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
      internal: {
        title: "Errore del server",
        description: "Si è verificato un errore interno",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore sconosciuto",
      },
    },
  },
  widget: {
    empty:
      "Nessun iscritto ancora. Condividi la tua pagina skill: ogni visita è un'occasione per far crescere la tua lista.",
    exportCsv: "Esporta CSV",
    columns: {
      date: "Data",
      name: "Nome",
      email: "Email",
      status: "Stato",
    },
    statusSuccess: "Acquisito",
    statusFailed: "Non riuscito",
  },
};
