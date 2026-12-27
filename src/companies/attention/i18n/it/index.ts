import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Da sistemare",
  titleShort: "Da sistemare",
  description:
    "Il lavoro in sospeso nella Sua azienda: fatture scadute, fatture fornitori da approvare, movimenti bancari da registrare e dichiarazioni in scadenza.",
  tag: "da sistemare",
  companyId: {
    label: "Azienda",
    description: "Azienda di cui mostrare il lavoro in sospeso",
  },
  response: {
    items: "Voci aperte",
  },
  items: {
    failedPayments: "Pagamenti non riusciti oggi",
    overdueInvoices: "Fatture clienti scadute",
    billsToApprove: "Fatture fornitori da approvare",
    billsToPay: "Fatture approvate da pagare",
    bankLinesToBook: "Movimenti bancari da registrare",
    documentsToReview: "Documenti fornitori da controllare",
    mailBillsToReview: "Fatture arrivate via e-mail da controllare",
    expenseReportsToApprove: "Note spese da approvare",
    draftJournalEntries: "Registrazioni in bozza",
    taxFilingsDue: "Dichiarazioni fiscali in scadenza",
    unresolvedErrors: "Errori non risolti",
    openSupportTickets: "Richieste di assistenza senza risposta",
    subscriptionsCanceledToday: "Abbonamenti disdetti oggi",
  },
  widget: {
    review: "Verifica",
    setup: "Primi passi",
    start: "Inizia",
    setupSteps: {
      customer: "Aggiungi un cliente",
      invoice: "Crea la prima fattura",
      bank: "Importa un estratto conto",
    },
    performance: "Situazione aziendale",
    performanceRows: {
      revenue: "Ricavi",
      expenses: "Costi",
      profit: "Utile netto",
    },
    forecast: "Scadenze delle prossime settimane",
    through: "Fino al {{date}}",
    forecastRows: {
      incoming: "Fatture da incassare",
      outgoing: "Fatture fornitori approvate",
      tax: "Prossima dichiarazione fiscale",
    },
    noneDue: "Nessuna scadenza",
    actions: {
      overdueInvoices: "Verifica fatture",
      billsToApprove: "Verifica fatture",
      billsToPay: "Verifica pagamenti",
      bankLinesToBook: "Avvia riconciliazione",
      documentsToReview: "Verifica documenti",
      mailBillsToReview: "Verifica fatture",
      expenseReportsToApprove: "Verifica report",
      draftJournalEntries: "Verifica registrazioni",
      taxFilingsDue: "Apri calendario",
      unresolvedErrors: "Verifica errori",
      openSupportTickets: "Rispondi",
      subscriptionsCanceledToday: "Verifica disdette",
      failedPayments: "Verifica pagamenti",
    },
    empty: "Al momento non c'è nulla da fare.",
    nextDue: "Prossima scadenza {{date}}",
    open: "Apri",
    loading: "Controllo del lavoro in sospeso…",
    selectCompany: "Scelga un'azienda per vedere il lavoro in sospeso.",
  },
  success: {
    title: "Lavoro in sospeso caricato",
    description: "Tutto ciò che richiede attenzione",
  },
  errors: {
    unauthorized: {
      title: "Accesso richiesto",
      description: "Effettui prima l'accesso",
    },
    validation: {
      title: "Dati non validi",
      description: "Controlli l'azienda",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Non fa parte di questa azienda",
    },
    server: {
      title: "Errore del server",
      description: "Impossibile caricare il lavoro in sospeso",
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
