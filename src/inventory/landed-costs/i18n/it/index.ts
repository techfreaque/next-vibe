import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    method: {
      value: "In base al valore",
      quantity: "In base alla quantità",
      weight: "In base al peso",
    },
  },
  tags: {
    inventory: "magazzino",
    landedCost: "oneri accessori",
  },
  list: {
    page: "Pagina",
    pageSize: "Record per pagina",
    search: "Cerca per riferimento o fornitore",
    eligibleLots: "Lotti a cui attribuire i costi",
    title: "Oneri accessori di acquisto",
    titleShort: "Oneri accessori",
    description:
      "Trasporto, dazi doganali e altri oneri di acquisto caricati sulla merce ricevuta. Le unità ancora a magazzino salgono di costo unitario, quelle già vendute finiscono nel costo del venduto.",
    success: "Oneri accessori caricati",
    add: "Aggiungi trasporto o dazi",
    addCost: "Aggiungi costo",
    empty: "Ancora nessun onere accessorio",
    emptyMessage:
      "Carica una fattura di trasporto o di dogana su una consegna e conosci il costo reale del tuo magazzino.",
    booked: "Registrato",
    notBooked: "Non registrato",
  },
  allocate: {
    openAllocation: "Apri la ripartizione",
    retry: "Riprova",
    noMatchingLots: "Nessun lotto corrisponde alla ricerca.",
    title: "Carica trasporto o dazi sul magazzino",
    titleShort: "Aggiungi onere accessorio",
    description:
      "Trasporto, dogana o movimentazione rendono la merce più cara. Scelga a quale merce si riferiscono.",
    success: "Onere accessorio salvato",
    done: "{{reference}} caricato sul magazzino",
    previewTitle: "Non ancora registrato. Controlli la ripartizione.",
    summary:
      "{{inventory}} sulla merce ancora a magazzino, {{cogs}} al costo del venduto, preso da {{account}}.",
    sourceSection: "Costo",
    lotsSection: "Merce",
    bookingSection: "Conto, data e nota",
    defaultReference: "Onere accessorio",
    journalDescription: "Onere accessorio {{reference}}",
    cogsDescription: "Onere accessorio {{reference}} su merce già venduta",
    skip: {
      noPeriods:
        "Non registrato: questa azienda non gestisce periodi contabili. I costi unitari sono stati aumentati.",
    },
    errors: {
      billNotFound: "Questa fattura passiva non esiste nell'azienda.",
      billNotBooked:
        "Si possono caricare sul magazzino solo fatture ricevute, approvate o pagate. Registra prima la fattura.",
      billFullyAllocated:
        "L'imponibile di questa fattura è già tutto caricato sul magazzino.",
      amountRequired:
        "Inserisci l'importo o scegli la fattura di trasporto o di dogana.",
      overBill:
        "L'importo supera il residuo della fattura: {{remaining}} {{currency}}.",
      badLots:
        "Lotti non leggibili. Un lotto per riga, con peso facoltativo: LOT-001 = 120.",
      noLots:
        "Nessun lotto trovato. Inserisci il riferimento del carico o i numeri di lotto.",
      lotNotFound: "Il lotto {{lot}} non esiste in questa azienda.",
      lotAmbiguous:
        "Il numero di lotto {{lot}} compare più volte. Usa l'ID del lotto.",
      weightMissing: "Manca il peso per il lotto {{lot}}.",
      noLotValue:
        "Il lotto {{lot}} non ha un costo nella valuta aziendale. Ripartisci per quantità o per peso.",
      zeroBasis: "Tutti i lotti hanno valore, quantità o peso pari a zero.",
      badAccount: "Su questo conto non si può registrare in questa azienda.",
      accountRequired:
        "Scegli il conto su cui sono stati registrati trasporto o dazi. La fattura non ha una riga di costo registrata da cui ricavarlo.",
      periodClosed:
        "Il periodo contabile di questa data è chiuso. Scegli una data in un periodo aperto.",
      noPeriod: "Nessun periodo contabile copre questa data. Aprine prima uno.",
      missingAccounts:
        "Crea prima nel piano dei conti un conto rimanenze e un conto costo del venduto.",
      postingFailed: "Non è stato possibile registrare la scrittura.",
    },
    action: "Aggiungi al valore della merce",
    lotsQuestion: "A quale merce si riferisce il costo?",
    lotsSearch: "Prodotto, lotto o consegna",
    noLotsYet:
      "Nessuna merce ricevuta a lotti. Registri prima il carico con un numero di lotto.",
    lotLine:
      "{{lot}}, ricevuto {{date}}, restano {{left}} di {{received}}, {{value}}",
    weight: "Peso di {{lot}}",
  },
  fields: {
    companyId: "Azienda",
    currency: "Valuta",
    allocations: "Costi caricati",
    lots: "Lotti",
    billId: "Fattura di trasporto o dogana",
    billIdHint:
      "La fattura da cui viene il costo. Se non inserisci un importo, si usa il suo imponibile.",
    amount: "Importo",
    amountHint: "Imponibile nella valuta aziendale, IVA esclusa.",
    method: "Ripartisci in base a",
    methodHint: "Per valore d'acquisto, per pezzi o per il peso inserito.",
    receipt: "Oppure un'intera consegna",
    receiptHint: "Il numero del carico. Tutta la merce riceve una quota.",
    lotsInput: "Lotti",
    lotsInputHint:
      "Numeri o ID di lotto, uno per riga. Per la ripartizione a peso aggiungi il peso: LOT-001 = 120",
    lotsPlaceholder: "LOT-2026-001 = 120\nLOT-2026-002 = 80",
    counterAccountId: "Costo registrato su",
    counterAccountIdHint:
      "Dove si trovano ora trasporto o dazi. Vuoto: il conto di costo della fattura.",
    reference: "Riferimento",
    referenceHint: "Compare nella scrittura. Vuoto: il numero della fattura.",
    date: "Data di registrazione",
    dateHint: "Vuoto significa oggi.",
    datePlaceholder: "2026-12-31",
    note: "Nota",
    preview: "Solo anteprima",
    previewHint:
      "Mostra la ripartizione senza registrare. Disattiva per registrare.",
    inventoryAmount: "Sul magazzino",
    cogsAmount: "Al costo del venduto",
    journalEntry: "Scrittura contabile",
    skipReason: "Non registrato perché",
    supplier: "Fornitore",
    lotCount: "Lotti",
    lotNumber: "Lotto",
    product: "Prodotto",
    warehouse: "Magazzino",
    receivedAt: "Ricevuto",
    onHand: "Giacenza / ricevuto",
    unitCost: "Costo unitario",
    landedSoFar: "Caricato finora",
    basis: "Base",
    unitCostChange: "Costo unitario prima → dopo",
  },
  errors: {
    validation: {
      title: "Controlla i dati",
      description: "Alcuni campi mancano o non sono validi.",
    },
    network: {
      title: "Errore di rete",
      description: "Server non raggiungibile. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per continuare.",
    },
    forbidden: {
      title: "Nessun accesso",
      description:
        "Per registrare oneri accessori ti servono i permessi di contabile, amministratore o titolare in questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description: "Questa azienda o questo lotto non esiste.",
    },
    server: {
      title: "Qualcosa è andato storto",
      description: "Non è stato salvato nulla. Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "È successo qualcosa di imprevisto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non ancora salvate.",
    },
    conflict: {
      title: "Ora non è possibile",
      description:
        "Il periodo è chiuso o i dati sono cambiati. Ricarica e riprova.",
    },
  },
};
