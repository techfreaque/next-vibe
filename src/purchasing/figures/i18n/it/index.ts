import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "Acquisti",
  },
  get: {
    title: "Cifre degli acquisti",
    titleShort: "Cifre",
    description:
      "Pagamenti ai fornitori, ordini aperti e consegne, come cifre per i pannelli.",
    fields: {
      companyId: {
        label: "Azienda",
        description: "La società per mostrare i dati del cruscotto per",
      },
      range: "Periodo",
      figures: "Solo questi dati",
    },
    figures: {
      paidToSuppliers: {
        label: "Pagato ai fornitori",
        description: "Pagamenti bancari associati a un fornitore",
      },
      paymentsWithoutBill: {
        label: "Pagamenti senza fattura",
        description: "Pagamenti bancari ai fornitori senza fattura allegata",
      },
      topSuppliers: {
        label: "Fornitori principali",
      },
      draftOrders: {
        label: "Ordini d'acquisto in bozza",
      },
      confirmedOrders: {
        label: "Ordini d'acquisto confermati",
      },
      ordersToReceive: {
        label: "In attesa di consegna",
        description:
          "Ordini inviati o confermati la cui merce non è arrivata per intero",
      },
      lateDeliveries: {
        label: "Consegne dei fornitori in ritardo",
      },
      activeSuppliers: {
        label: "Fornitori attivi",
      },
      openOrderValue: {
        label: "Da ricevere, tasse incluse",
        description:
          "Quanto resta da consegnare sugli ordini inviati e confermati",
      },
      upcomingDeliveries: {
        label: "Prossime consegne",
      },
      supplierPerformanceRanking: "Classifica dei fornitori",
      supplierPerformanceByMonth: "Prestazioni dei fornitori per mese",
      supplierReliability: {
        label: "Affidabilità dei fornitori",
        description:
          "Consegne puntuali e complete negli ultimi 12 mesi, i peggiori per primi",
      },
    },
    payments: {
      one: "1 pagamento",
      many: "{{count}} pagamenti",
    },
    dueSoon: {
      one: "1 in scadenza nei prossimi 7 giorni",
      many: "{{count}} in scadenza nei prossimi 7 giorni",
    },
    columns: {
      supplier: "Fornitore",
      bills: "Fatture",
      withoutBill: "Senza fattura",
      paid: "Pagato",
      billed: "Fatturato",
      order: "Ordine",
      expected: "Prevista",
      total: "Da ricevere, tasse incluse",
    },
    late: "In ritardo",
    links: {
      orders: "Tutti gli ordini di acquisto",
      suppliers: "Fornitori",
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
        description: "Ci sono modifiche non salvate",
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
