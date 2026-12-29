import type { translations as enTranslations } from "../en";

/** Labels for a count: one, a few (Slavic plural) and many. */
const itemsOne = {
  overdueInvoices: "Fattura cliente scaduta",
  billsToApprove: "Fattura fornitore da approvare",
  billsToPay: "Fattura approvata da pagare",
  bankLinesToBook: "Movimento bancario da registrare",
  documentsToReview: "Documento fornitore da controllare",
  mailBillsToReview: "Fattura arrivata via e-mail da controllare",
  expenseReportsToApprove: "Nota spese da approvare",
  draftJournalEntries: "Registrazione contabile in bozza",
  taxFilingsDue: "Dichiarazione fiscale in scadenza",
  unresolvedErrors: "Errore non risolto",
  openSupportTickets: "Richiesta di assistenza senza risposta",
  subscriptionsCanceledToday: "Abbonamento disdetto oggi",
};

const items = {
  overdueInvoices: "Fatture clienti scadute",
  billsToApprove: "Fatture fornitori da approvare",
  billsToPay: "Fatture approvate da pagare",
  bankLinesToBook: "Movimenti bancari da registrare",
  documentsToReview: "Documenti fornitori da controllare",
  mailBillsToReview: "Fatture arrivate via e-mail da controllare",
  expenseReportsToApprove: "Note spese da approvare",
  draftJournalEntries: "Registrazioni contabili in bozza",
  taxFilingsDue: "Dichiarazioni fiscali in scadenza",
  unresolvedErrors: "Errori non risolti",
  openSupportTickets: "Richieste di assistenza senza risposta",
  subscriptionsCanceledToday: "Abbonamenti disdetti oggi",
};

export const translations: typeof enTranslations = {
  title: "Da sistemare",
  titleShort: "Da sistemare",
  description:
    "Quello che resta da fare nella tua azienda: fatture scadute, fatture dei fornitori da approvare, movimenti bancari da registrare e dichiarazioni in scadenza.",
  tag: "da sistemare",
  companyId: {
    label: "Azienda",
    description: "Azienda di cui vuoi vedere le attività in sospeso.",
  },
  response: {
    items: "Voci aperte",
  },
  items,
  itemsFew: items,
  itemsOne,
  widget: {
    empty: "Al momento non c'è nulla da fare.",
    nextDue: "Prossima scadenza {{date}}",
    overdueSince: "Scadenza superata dal {{date}}",
    open: "Apri",
    loading: "Controllo delle attività in sospeso…",
    selectCompany: "Scegli un’azienda per vedere le attività in sospeso.",
  },
  success: {
    title: "Attività in sospeso caricate",
    description: "Tutto ciò che richiede attenzione",
  },
  errors: {
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per vedere le attività in sospeso.",
    },
    validation: {
      title: "Dati non validi",
      description: "Controlla l’azienda",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Non fai parte di questa azienda.",
    },
    server: {
      title: "Errore del server",
      description: "Impossibile caricare le attività in sospeso.",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Qualcosa è andato storto",
    },
    conflict: { title: "Conflitto", description: "Conflitto di dati" },
    network: {
      title: "Errore di rete",
      description: "Server non raggiungibile",
    },
    notFound: { title: "Non trovato", description: "Azienda non trovata" },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Ci sono modifiche non salvate",
    },
  },
};
