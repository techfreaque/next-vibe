import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    clients: "Clienti",
  },
  get: {
    title: "Panoramica clienti",
    titleShort: "Clienti",
    description:
      "Tutte le società di cui tieni la contabilità: partite aperte, dichiarazioni in scadenza e stato della chiusura. Apri una riga per vedere le sue attività.",
    success: "Clienti caricati",
    show: "Aggiorna",
    empty: "Nessuna società trovata",
    emptyHint:
      "Vedi le società di cui sei membro. Chiedi al cliente di invitarti come contabile.",
  },
  fields: {
    search: "Cerca",
    searchPlaceholder: "Nome della società",
    onlyOpen: "Solo con partite aperte",
    onlyOpenHint: "Nasconde le società senza attività.",
    clients: "Lavoro aperto per cliente",
    totals: "Totali",
  },
  totals: {
    companies: "Aziende clienti",
    withOpenItems: "{{count}} con partite aperte",
    taxFilingsDue: "Dichiarazioni in scadenza",
    documentsToBook: "Documenti e movimenti da registrare",
    periodsToClose: "Mesi da chiudere",
  },
  columns: {
    company: "Società",
    role: "Il tuo ruolo",
    openItems: "Partite aperte",
    overdueInvoices: "Fatture scadute",
    billsToPay: "Fatture fornitori da pagare",
    toBook: "Da registrare",
    tax: "Dichiarazioni",
    close: "Chiusura",
  },
  tax: {
    none: "Nulla in scadenza",
    due: "{{count}} in scadenza, la prossima il {{date}}",
    count: "{{count}} in scadenza",
  },
  close: {
    open: "{{count}} mesi precedenti ancora da chiudere",
    closedThrough: "Chiuso fino a {{period}}",
    none: "Nessun mese ancora chiuso",
  },
  roles: {
    owner: "Proprietario",
    admin: "Amministratore",
    accountant: "Contabile",
    member: "Membro",
    viewer: "Sola lettura",
  },
  errors: {
    validation: {
      title: "Controlla i dati",
      description: "Alcuni campi non sono validi.",
    },
    network: {
      title: "Problema di connessione",
      description: "La richiesta non ha raggiunto il server. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per vedere i tuoi clienti.",
    },
    forbidden: {
      title: "Non consentito",
      description: "Non puoi aprire questa panoramica.",
    },
    notFound: {
      title: "Non trovato",
      description: "Nessun risultato.",
    },
    server: {
      title: "Panoramica non riuscita",
      description:
        "Non è stato possibile caricare la panoramica clienti. Riprova.",
    },
    unknown: {
      title: "Qualcosa è andato storto",
      description: "Si è verificato un errore imprevisto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salva o scarta prima le modifiche.",
    },
    conflict: {
      title: "Modificato nel frattempo",
      description: "I dati sono cambiati. Ricarica e riprova.",
    },
  },
};
