import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pagamento",
  },
  get: {
    title: "Dati di fatturazione",
    titleShort: "Dati",
    description:
      "Fatture aperte e scadute, fatture fornitori da pagare, bozze e preventivi inviati, in numeri per i cruscotti.",
    fields: {
      recurringSearch: "Cerca fatture ricorrenti",
      companyId: {
        label: "Azienda",
        description: "La società per mostrare i dati del cruscotto per",
      },
      range: "Periodo",
      figures: "Solo questi dati",
    },
    figures: {
      recurringMonthly: {
        label: "Ricorrenti: importo al mese",
        description:
          "Quanto portano in un mese le fatture in corso. Trimestri e anni sono ripartiti in parti uguali.",
      },
      recurringRunning: "Ricorrenti: in corso",
      recurringDueSoon: "Ricorrenti: da pagare nei prossimi 7 giorni",
      recurringOverdue: "Ricorrenti: pagamento scaduto",
      openInvoices: {
        label: "Fatture aperte",
      },
      overdueInvoices: {
        label: "Scaduto dai clienti",
      },
      unpaidBills: {
        label: "Fatture fornitori da pagare",
      },
      billsToPay: {
        label: "Fatture da pagare",
        description: "Fatture fornitori approvate meno quanto già pagato",
      },
      draftInvoices: {
        label: "Bozze di fattura",
        note: "Non ancora emesse",
      },
      sentQuotes: {
        label: "Preventivi inviati",
      },
      recentInvoices: {
        label: "Fatture recenti",
      },
      recentQuotes: {
        label: "Preventivi recenti",
      },
      billsReceived: {
        label: "Fatture ricevute",
      },
      billsSettled: {
        label: "Fatture saldate",
      },
      recentBills: {
        label: "Ultime fatture dei fornitori",
      },
      customersOverLimit: {
        label: "Clienti oltre il limite",
        description: "Devono più del limite di credito impostato",
      },
      lateInstalments: {
        label: "Rate scadute",
        description: "Rate di piani attivi oltre la data",
      },
      lateFeesApproved: "More approvate",
      lateFeesWaived: "More non addebitate",
      lateFeeOverdueInvoices: "Fatture scadute",
      lateFeesToApprove: {
        label: "Penali di mora da approvare",
        description: "Calcolate su fatture scadute e ancora da decidere",
      },
    },
    documents: {
      one: "1 documento",
      many: "{{count}} documenti",
    },
    drafts: {
      one: "1 bozza",
      many: "{{count}} bozze",
    },
    columns: {
      supplier: "Fornitore",
      date: "Data",
      customer: "Cliente",
      number: "Numero",
      due: "Scadenza",
      validUntil: "Valido fino al",
      status: "Stato",
      total: "Totale",
      open: "Aperto",
    },
    noCustomer: "Nessun cliente",
    unnumbered: "Bozza",
    actions: {
      send: "Invia",
      makeInvoice: "Crea fattura",
    },
    links: {
      recurring: "Fatture ricorrenti",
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
