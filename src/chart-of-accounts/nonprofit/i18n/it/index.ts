import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  yes: "Sì",
  no: "No",
  tags: {
    accounting: "Contabilità",
    nonprofit: "Non profit",
    statements: "Rendiconti",
  },
  enums: {
    sphere: {
      main: "Attività principale",
      business: "Attività d'impresa",
      ideal: "Sfera non commerciale (ideale)",
      assetManagement: "Gestione patrimoniale",
      purposeOperation: "Attività legata allo scopo statutario",
      commercial: "Attività commerciale",
      statutoryUnpaid: "Attività statutaria, gratuita",
      statutoryPaid: "Attività statutaria, a pagamento",
      mission: "Attività istituzionale",
      trading: "Attività commerciale accessoria",
    },
    control: {
      notMarked:
        "L'azienda non è ancora contrassegnata come ente non profit. Fallo nelle impostazioni non profit.",
      sphereWithoutDimension:
        "{{sphere}} non ha una dimensione. Tutte le sue registrazioni finiscono per ora nell'attività principale.",
      taxableProfit:
        "{{sphere}} chiude con un utile di {{amount}}. Questa parte di solito è soggetta a imposta sul reddito.",
      thresholdExceeded:
        "I ricavi di {{sphere}} superano la soglia annua di {{amount}}. Verifica le conseguenze fiscali con il tuo commercialista.",
      notBalanced:
        "L'attivo non è pari a passività più patrimonio netto (differenza {{amount}}). Controlla la contabilità prima di usare questi rendiconti.",
      noCountryProfile:
        "Non ci sono ancora regole per il paese dell'azienda. I rendiconti usano una suddivisione generale tra attività istituzionale e commerciale.",
    },
  },
  statements: {
    title: "Rendiconti dell'ente non profit",
    titleShort: "Rendiconti non profit",
    description:
      "Proventi e oneri suddivisi per area di attività, attività e passività a fine periodo, preparati dalla tua contabilità per un'associazione, una fondazione o un altro ente non profit.",
    submit: "Prepara rendiconti",
    success: "Rendiconti preparati",
    draftNote:
      "Bozza dalla tua contabilità da far verificare a un commercialista. Non certificata e non pronta per il deposito.",
    genericProfile: "Nessuna regola nazionale registrata",
    bySphereTitle: "Risultato per area di attività",
    incomeTitle: "Proventi e oneri",
    noMovements: "Nessuna registrazione di proventi o oneri in questo periodo.",
    assetsTitle: "Attività e passività",
  },
  settings: {
    title: "Impostazioni non profit",
    titleShort: "Impostazioni non profit",
    description:
      "Contrassegna l'azienda come ente non profit e scegli quale centro di costo o progetto identifica ogni area di attività.",
    submit: "Salva",
    success: "Impostazioni salvate",
    untagged: "Tutte le registrazioni senza dimensione di area",
    howItWorks:
      "Assegna alle registrazioni la dimensione della loro area. Le registrazioni senza assegnazione contano come attività principale. Per togliere un'assegnazione, scegli l'area e lascia vuota la dimensione.",
  },
  fields: {
    currencyPlaceholder: "Valuta dell'azienda",
    companyId: "Azienda",
    from: "Dal",
    fromHelp: "Vuoto: 1° gennaio di quest'anno.",
    to: "Al",
    currency: "Valuta",
    currencyHelp: "Lascia vuoto per la valuta aziendale.",
    reportCompanyName: "Azienda",
    reportCurrency: "Valuta",
    country: "Regole nazionali",
    draft: "Bozza",
    legalBasis: "Base normativa",
    isNonprofit: "Ente non profit",
    isNonprofitHelp:
      "Associazione, fondazione, ente benefico o altra organizzazione che non distribuisce utili.",
    sphereDimensions: "Aree e relative dimensioni",
    spheres: "Aree",
    incomeAccounts: "Proventi e oneri",
    totalRevenue: "Proventi",
    totalExpenses: "Oneri",
    totalResult: "Risultato",
    assets: "Attività",
    liabilities: "Passività",
    totalAssets: "Totale attività",
    totalLiabilities: "Totale passività",
    netAssets: "Patrimonio netto",
    isBalanced: "In pareggio",
    controls: "Controlli",
    sphere: "Area di attività",
    sphereHelp: "Valgono solo le aree del paese dell'azienda.",
    dimensionId: "Centro di costo o progetto",
    dimensionHelp:
      "Scegli per nome. Lascia vuoto il campo per rimuovere l’assegnazione.",
    taxable: "Di solito imponibile",
    code: "Codice",
    name: "Conto",
    total: "Totale",
    income: "proventi",
    kind: "Sezione",
    amount: "Importo",
  },
  errors: {
    validation: {
      title: "Controlla i dati",
      description: "Alcuni valori mancano o non sono validi.",
    },
    network: {
      title: "Problema di connessione",
      description: "La richiesta non ha raggiunto il server. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per usare gli strumenti contabili.",
    },
    forbidden: {
      title: "Nessun accesso",
      description: "Il tuo ruolo in questa azienda non lo consente.",
    },
    notFound: {
      title: "Non trovato",
      description: "L'azienda o la dimensione non esiste qui.",
    },
    server: {
      title: "Errore del server",
      description: "Il calcolo non è riuscito. Riprova più tardi.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Qualcosa è andato storto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Prima salva o annulla le modifiche.",
    },
    conflict: {
      title: "Valute diverse",
      description:
        "Registrazioni in più valute senza importo nella valuta aziendale. Scegli una valuta.",
    },
    invalidRange: "La data di fine è precedente a quella di inizio.",
    sphereNotInProfile:
      "Quest'area non esiste nelle regole del paese dell'azienda.",
  },
};
