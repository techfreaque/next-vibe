import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Inventario",
  tags: {
    inventory: "inventario",
    digital: "scorte digitali",
  },
  get: {
    title: "Scorte digitali",
    titleShort: "Scorte digitali",
    description:
      "Il credito prepagato presso ogni fornitore di IA, gestito come scorta: saldo, valore, punto di riordino, ricariche e consumi di ogni mese. In più i piani e i pacchetti che vende, con le unità vendute.",
    success: "Scorte digitali caricate",
    back: "Indietro",
    pickCompany: "Scelga un'azienda per vederne le scorte digitali.",
    walletsSection: "Credito presso i fornitori",
    walletsHint:
      "I saldi arrivano dalle letture orarie dei fornitori. Punto di riordino = soglia di avviso per saldo basso.",
    walletsEmpty:
      "Nessun conto fornitore per questa azienda. Compaiono quando in Finanza le colleghi un fornitore.",
    movementsSection: "Movimenti per mese",
    movementsHint:
      "I mesi misurati sommano le letture orarie e chiudono sul saldo contato. I mesi stimati prendono le ricariche da fatture e righe bancarie. La prima lettura fa da inventario: il consumo sfuggito al nostro registro viene ripartito su quei mesi in base alle ricariche.",
    allProviders: "Tutti i fornitori",
    productsSection: "Prodotti digitali",
    productsHint:
      "Gli articoli digitali del catalogo. Piani e pacchetti di crediti arrivano dal listino. Le unità vendute contano le righe di fatture pagate nell'anno.",
    productsEmpty: "Nessun prodotto digitale nel catalogo di questa azienda.",
    tieHint:
      "Il credito presso i fornitori vale {{value}}. Il conto risconti attivi riporta {{ledger}}: {{gap}} di credito risulta ancora a costo.",
    tieOk:
      "Il conto risconti attivi coincide con il credito presso i fornitori.",
    autoTopUp: "Ricarica automatica",
    retired: "Ritirato",
    noValue: "Crediti del piano, senza valore monetario",
    creditsUnit: "crediti",
  },
  fields: {
    companyId: "Azienda",
    year: "Anno",
    currency: "Valuta",
    walletValue: "Credito disponibile",
    prepaidLedgerBalance: "Anticipi in contabilità",
    unbookedPrepaid: "Non ancora registrato",
    lowCount: "Bassi o vuoti",
    wallets: "Conti",
    movements: "Movimenti",
    products: "Prodotti",
    provider: "Fornitore",
    balance: "Saldo",
    value: "Valore",
    reorderPoint: "Punto di riordino",
    status: "Stato",
    lastReading: "Ultima lettura",
    receipts: "Ricariche",
    issues: "Consumi",
    month: "Mese",
    opening: "Apertura",
    adjustments: "Rettifica inventariale",
    closing: "Chiusura",
    closingValue: "Valore a fine mese",
    basis: "Fonte",
    product: "Prodotto",
    sku: "SKU",
    interval: "Fatturazione",
    prices: "Prezzi",
    unitsSold: "Unità vendute",
    revenue: "Fatturato",
    lastSold: "Ultima vendita",
  },
  status: {
    ok: "Disponibile",
    low: "Basso",
    out: "Vuoto",
    unknown: "Nessuna lettura",
  },
  basis: {
    measured: "Misurato",
    estimated: "Stimato",
  },
  interval: {
    MONTHLY: "Mensile",
    YEARLY: "Annuale",
    oneTime: "Una tantum",
  },
  errors: {
    validation: {
      title: "Dati non validi",
      description: "Controlli azienda e anno.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Acceda per vedere le scorte digitali.",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Non può vedere le scorte di questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description: "L'azienda non esiste o non è attiva.",
    },
    conflict: {
      title: "Conflitto",
      description: "I dati sono cambiati, ricarichi.",
    },
    server: {
      title: "Errore del server",
      description: "Impossibile calcolare le scorte digitali.",
    },
    network: {
      title: "Errore di rete",
      description: "La richiesta non ha raggiunto il server.",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un problema imprevisto.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salvi o annulli prima le modifiche.",
    },
  },
};
