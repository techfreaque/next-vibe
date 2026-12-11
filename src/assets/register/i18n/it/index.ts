import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "cespiti",
    lowValue: "beni di modico valore",
    transfers: "trasferimenti di cespiti",
    counts: "inventario cespiti",
  },
  enums: {
    countStatus: {
      open: "Inventario in corso",
      approved: "Approvato",
    },
    countResult: {
      pending: "Non ancora contato",
      found: "Al suo posto",
      moved: "Trovato altrove",
      damaged: "Danneggiato",
      missing: "Mancante",
      unregistered: "Non a registro",
    },
    transferSource: {
      transfer: "Trasferimento",
      count: "Inventario",
      edit: "Modifica della scheda",
    },
    lowValueState: {
      candidate: "Non ancora registrato",
      expensed: "Spesato",
      capitalized: "Capitalizzato",
    },
  },
  fields: {
    companyId: "Azienda",
    assetId: "Cespite",
    inventoryNumber: "N. inventario",
    name: "Cespite",
    acquisitionCost: "Costo storico",
    currency: "Valuta",
    acquiredOn: "Acquistato il",
    location: "Ubicazione",
    responsiblePerson: "Responsabile",
    department: "Reparto",
    custodian: "Assegnatario",
    state: "Stato",
    expensedOn: "Registrato il",
    journalEntry: "Scrittura",
    threshold: "Soglia di modico valore",
    thresholdHelp:
      "I beni fino a questo importo vanno subito a costo e restano tracciati fuori bilancio.",
    thresholdSource: "Soglia stabilita da",
    legalBasis: "Base normativa",
    eventDate: "Data di registrazione",
    expenseAccountId: "Conto di costo",
    clearingAccountId: "Conto su cui è l'acquisto",
    clearingAccountHelp:
      "Di solito il conto transitorio acquisti cespiti su cui è stata registrata la fattura del fornitore.",
    notes: "Note",
    transferDate: "Data del trasferimento",
    toLocation: "Nuova ubicazione",
    toResponsible: "Nuovo responsabile",
    toResponsibleHelp: "Lascia vuoto per usare il nome del nuovo assegnatario.",
    toDepartmentId: "Nuovo reparto",
    toEmployeeId: "Nuovo assegnatario",
    reason: "Motivo",
    source: "Origine",
    from: "Da",
    to: "A",
    countDate: "Data dell'inventario",
    countNumber: "Inventario",
    scopeLocation: "Solo questa ubicazione",
    scopeDepartmentId: "Solo questo reparto",
    status: "Stato",
    lineId: "Riga",
    result: "Esito",
    observedLocation: "Dove è stato trovato",
    note: "Nota",
    description: "Descrizione dell'oggetto",
    expected: "Attesi",
    found: "Trovati",
    moved: "Spostati",
    damaged: "Danneggiati",
    missing: "Mancanti",
    unregistered: "Non a registro",
    pending: "Da contare",
    missingCost: "Costo dei cespiti mancanti",
    total: "Totale",
    items: "Cespiti",
    transfers: "Trasferimenti",
    counts: "Inventari",
    lines: "Righe",
    approvalNote: "Nota di approvazione",
    approvedBy: "Approvato",
  },
  lowValue: {
    list: {
      title: "Beni di modico valore",
      titleShort: "Modico valore",
      description:
        "I beni sotto la tua soglia: subito a costo, ma sempre tracciati per inventario e responsabilità.",
      success: "Beni di modico valore caricati",
      show: "Mostra",
      empty: "Nessun bene di modico valore",
      emptyMessage:
        "Nessun cespite in questa valuta rientra nella soglia. Registra un nuovo cespite o alza la soglia.",
      sourceCompany: "La tua politica contabile",
      sourceProfile:
        "Valore del paese (bozza, verificalo con il commercialista)",
      sourceNone: "Non impostata",
      noThreshold:
        "Questa azienda non ha ancora una soglia di modico valore. Impostala per classificare i cespiti.",
      otherCurrency:
        "Cespiti in altra valuta, non confrontati con la soglia: {{count}}",
      expense: "Spesa subito",
      setPolicy: "Imposta soglia",
    },
    policy: {
      title: "Soglia di modico valore",
      titleShort: "Imposta soglia",
      description:
        "La tua politica contabile: i beni fino a questo importo vanno a costo all'acquisto e restano tracciati fuori bilancio.",
      success: "Soglia salvata",
      submit: "Salva soglia",
    },
    expense: {
      title: "Spesare un bene di modico valore",
      titleShort: "Spesa subito",
      description:
        "Registra l'intero costo in un'unica scrittura su un conto di costo. Il bene resta tracciato per inventario e responsabilità, senza ammortamento.",
      success: "Bene spesato",
      submit: "Registra la spesa",
      replay: "Già registrato",
    },
  },
  transfers: {
    list: {
      title: "Trasferimenti di cespiti",
      titleShort: "Trasferimenti",
      description:
        "Chi aveva quale cespite, dove e da quando: ogni passaggio tra ubicazioni, persone e reparti.",
      success: "Trasferimenti caricati",
      show: "Mostra",
      empty: "Ancora nessun trasferimento",
      emptyMessage: "Trasferisci un cespite per avviarne lo storico.",
      newTransfer: "Trasferisci un cespite",
    },
    create: {
      title: "Trasferisci un cespite",
      titleShort: "Trasferisci",
      description:
        "Assegna un cespite a un'altra ubicazione, persona o reparto. La vecchia e la nuova assegnazione restano nello storico.",
      success: "Cespite trasferito",
      submit: "Trasferisci",
    },
  },
  counts: {
    list: {
      title: "Inventario cespiti",
      titleShort: "Inventari",
      description:
        "Inventario fisico dei cespiti: cosa è stato trovato, cosa si è spostato, cosa manca.",
      success: "Inventari caricati",
      show: "Mostra",
      empty: "Ancora nessun inventario",
      emptyMessage:
        "Avvia un inventario per confrontare il registro con ciò che c'è davvero.",
      newCount: "Avvia inventario",
      open: "Apri",
    },
    create: {
      title: "Avvia un inventario cespiti",
      titleShort: "Avvia inventario",
      description:
        "Elenca tutti i cespiti a registro alla data dell'inventario (o una sola ubicazione o reparto) da spuntare sul posto.",
      success: "Inventario avviato",
      submit: "Avvia inventario",
    },
    detail: {
      title: "Inventario cespiti",
      titleShort: "Inventario",
      description:
        "Spunta ogni cespite e approva l'inventario quando tutte le righe sono fatte.",
      success: "Inventario caricato",
      record: "Registra",
      addFind: "Aggiungi un oggetto non a registro",
      approve: "Approva l'inventario",
      retire: "Dismetti",
      allCounted:
        "Tutte le righe sono contate. Approva l'inventario per applicare gli spostamenti.",
      pendingLeft: "Righe ancora da contare: {{count}}",
      missingHint:
        "I cespiti mancanti restano a registro finché non li dismetti con un motivo.",
      approvedOn: "Approvato il {{date}}",
    },
    record: {
      title: "Registra un esito d'inventario",
      titleShort: "Registra",
      description:
        "Cosa hai trovato per questo cespite? Per un oggetto non a registro lascia vuota la riga e descrivilo.",
      success: "Esito registrato",
      submit: "Salva esito",
    },
    approve: {
      title: "Approva l'inventario cespiti",
      titleShort: "Approva",
      description:
        "Chiude l'inventario. I cespiti trovati altrove passano all'ubicazione registrata, quelli mancanti vengono elencati per la dismissione.",
      success: "Inventario approvato",
      submit: "Approva",
      moved: "Cespiti spostati nella nuova ubicazione: {{count}}",
      skipped:
        "Spostamenti saltati perché il cespite è stato trasferito dopo l'avvio: {{count}}",
    },
  },
  errors: {
    validation: {
      title: "Controlla i dati",
      description: "Alcuni campi mancano o non sono validi.",
    },
    network: {
      title: "Errore di rete",
      description: "Il server non è raggiungibile. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per lavorare con il registro cespiti.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Serve il ruolo di contabile, amministratore o titolare in questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description: "Questo cespite o inventario non esiste in questa azienda.",
    },
    server: {
      title: "Qualcosa è andato storto",
      description: "Non è stato possibile aggiornare il registro. Riprova.",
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
      title: "Non possibile ora",
      description:
        "Il record è cambiato o non è nello stato giusto. Ricarica e riprova.",
    },
    noThreshold:
      "Imposta prima una soglia di modico valore per questa azienda.",
    aboveThreshold: "Questo cespite costa più della soglia di modico valore.",
    currencyMismatch: "Il cespite è in una valuta diversa dalla soglia.",
    notAcquired:
      "Solo i cespiti non ancora entrati in funzione possono essere spesati come beni di modico valore.",
    alreadyPosted:
      "Questo cespite ha già una capitalizzazione o un'altra scrittura.",
    periodClosed: "La data di registrazione cade in un periodo chiuso.",
    accountsInvalid:
      "Scegli due conti diversi, attivi e movimentabili di questa azienda.",
    journalPostFailed: "Non è stato possibile registrare la scrittura.",
    retired: "Un cespite dismesso non si può trasferire.",
    nothingChanged: "Cambia almeno ubicazione, persona o reparto.",
    dateBeforeAcquired: "La data è precedente all'acquisto del cespite.",
    dateBeforeLastTransfer:
      "La data è precedente all'ultimo trasferimento del cespite.",
    dateInFuture: "La data non può essere nel futuro.",
    departmentInvalid: "Scegli un reparto attivo di questa azienda.",
    employeeInvalid: "Scegli un dipendente attivo di questa azienda.",
    countClosed: "Questo inventario è già approvato.",
    pendingLines: "Conta tutte le righe prima di approvare.",
    lineInvalid: "Scegli una riga di questo inventario.",
    descriptionRequired: "Descrivi l'oggetto trovato.",
    observedLocationRequired: "Indica dove è stato trovato il cespite.",
    unregisteredNoLine:
      "Un oggetto non a registro non ha una riga: lascia vuota la riga.",
    noAssetsInScope:
      "Nessun cespite a registro corrisponde a questo inventario.",
  },
};
