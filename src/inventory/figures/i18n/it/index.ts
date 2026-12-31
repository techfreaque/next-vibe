import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    prepaidMovements: "Movimenti del prepagato per mese",
    prepaidDifference: "Prepagato: differenza dal libro mastro",
    prepaidLedger: "Prepagato secondo il libro mastro",
    stockProductValues: "Valore delle scorte per prodotto",
    stockCurrencyTotals: "Valore delle scorte per valuta",
  },
  tags: {
    inventory: "Inventario",
  },
  get: {
    title: "Cifre del magazzino",
    titleShort: "Cifre",
    description:
      "Prodotti disponibili, in esaurimento o esauriti, trasferimenti e magazzini, come cifre per i pannelli.",
    fields: {
      companyId: {
        label: "Azienda",
        description: "La società per mostrare i dati del cruscotto per",
      },
      range: "Periodo",
      figures: "Solo questi dati",
    },
    figures: {
      productsInStock: {
        label: "Prodotti disponibili",
      },
      productsOutOfStock: {
        label: "Prodotti esauriti",
      },
      productsLowOnStock: {
        label: "Prodotti in esaurimento",
      },
      transfersInTransit: {
        label: "Trasferimenti in transito",
      },
      warehouses: {
        label: "Magazzini",
      },
      stockToWatch: {
        label: "Scorte basse o esaurite oggi",
      },
      stockValue: {
        label: "Valore delle scorte",
        description:
          "Costo della merce in magazzino, prima entrata, prima uscita",
      },
      expiringValue: {
        label: "Valore in scadenza",
        description: "Costo dei lotti che scadono entro 30 giorni",
      },
      expiredValue: {
        label: "Valore scaduto",
        description: "Costo dei lotti oltre la data di scadenza",
      },
      stockByAge: {
        label: "Scorte per età",
        description: "Da quanto tempo la merce è in magazzino",
      },
      prepaidValue: {
        label: "Prepagato presso i fornitori",
        description: "Quanto resta sui conti pagati in anticipo",
      },
      prepaidLow: {
        label: "Saldi da ricaricare",
        description: "Conti prepagati quasi o del tutto vuoti",
      },
      prepaidBalances: {
        label: "Prepagato per fornitore",
        description: "Prima il saldo maggiore",
      },
    },
    columns: {
      reorder: "Riordino",
      supplier: "Fornitore",
      age: "Età",
      quantity: "Quantità",
      value: "Valore",
      product: "Prodotto",
      warehouse: "Magazzino",
      available: "Disponibile",
    },
    reorder: {
      noRule: "Scorta minima non impostata",
      covered: "Gli arrivi coprono la scorta minima",
      needed: "Da riordinare",
      inactive: "Prodotto non attivo",
    },
    unnamedProduct: "Prodotto senza nome",
    actions: {
      newOrder: "Crea un ordine manuale",
    },
    links: {
      valuation: "Valutazione delle scorte",
      stock: "Livelli delle scorte",
      transfers: "Trasferimenti",
      warehouses: "Magazzini",
      reorder: "Da riordinare",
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
        description: "Devi appartenere a questa azienda",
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
