import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    tax: "fisco",
    vat: "IVA",
    oss: "OSS",
    withholding: "ritenuta alla fonte",
  },
  enums: {
    scheme: {
      union: "Regime unionale (OSS)",
      nonUnion: "Regime non unionale (OSS)",
      import: "Regime importazioni (IOSS)",
    },
    incomeType: {
      dividends: "Dividendi",
      interest: "Interessi",
      royalties: "Canoni e royalty",
      services: "Prestazioni di non residenti",
      other: "Altri redditi",
    },
    direction: {
      withheld: "Abbiamo trattenuto l’imposta",
      suffered: "Ci hanno trattenuto l’imposta",
    },
    basis: {
      statutory: "Aliquota di legge",
      treaty: "Aliquota convenzionale",
      exempt: "Esente",
      manual: "Aliquota inserita a mano",
    },
    status: {
      open: "Aperta",
      remitted: "Versata all'Erario",
      credited: "Scomputata nella nostra dichiarazione",
      cancelled: "Annullata",
    },
    exclusion: {
      domestic: "Vendita nazionale",
      b2b: "Cliente business con partita IVA UE",
      outsideScheme: "Fuori da questo regime",
      notTaxed: "Senza IVA",
      noCountry: "Paese del cliente mancante",
    },
  },
  fields: {
    companyId: "Azienda",
    scheme: "Regime",
    period: "Periodo",
    periodHelp:
      "Trimestre, es. 2026-Q3. Regime importazioni: mese, es. 2026-10.",
    country: "Stato membro",
    rate: "Aliquota IVA",
    standardRate: "Aliquota ordinaria locale",
    documents: "Documenti",
    net: "Imponibile",
    vat: "IVA",
    rows: "Cessioni",
    corrections: "Rettifiche di periodi precedenti",
    correctedPeriod: "Rettifica",
    excluded: "Esclusi",
    threshold: "Soglia UE",
    thresholdExceeded: "Oltre la soglia di 10.000 EUR",
    csv: "Esporta (CSV)",
    legalBasis: "Riferimento normativo",
    totalVat: "IVA dovuta",
    direction: "Tipo",
    counterparty: "Beneficiario o pagatore",
    payeeName: "Chi hai pagato o chi ti ha pagato",
    counterpartyCountry: "Paese di residenza",
    counterpartyCountryHelp:
      "Dove l’altra parte ha la residenza fiscale, per esempio US o CZ.",
    incomeType: "Tipo di reddito",
    paymentDate: "Data di pagamento",
    currency: "Valuta",
    gross: "Importo lordo",
    treatyRatePercent: "Aliquota convenzionale (%)",
    treatyRateHelp:
      "Solo con un certificato di residenza fiscale valido del percipiente.",
    exempt: "Esente (direttiva UE o provvedimento)",
    nonCooperative: "Percipiente in una giurisdizione non cooperativa",
    manualRatePercent: "Aliquota trattenuta (%)",
    manualRateHelp:
      "Per le ritenute subite, o se il tuo Paese non prevede un'aliquota di legge per questo reddito.",
    certificateRef: "Riferimento del certificato o provvedimento",
    sourceDocumentId: "Fattura passiva o attiva",
    basis: "Base",
    appliedRate: "Aliquota",
    withheld: "Ritenuta operata",
    netPaid: "Netto pagato",
    dueDate: "Scadenza",
    status: "Stato",
    settledOn: "Versata o detratta il",
    settlementRef: "Riferimento del versamento o della dichiarazione",
    correctsRecordId: "Voce da correggere",
    correctsRecordIdHelp: "La voce errata che questa sostituisce.",
    correctionReason: "Che cosa era sbagliato?",
    correctionReasonHelp:
      "Resta accanto alla voce, così in caso di controllo si vede il motivo.",
    year: "Anno",
    records: "Registrazioni",
    toRemit: "Ancora da versare all'Erario",
    remitted: "Versata all'Erario",
    creditable: "Ritenute subite a scomputo",
    profileId: "Regole del Paese",
  },
  oss: {
    title: "Dichiarazione OSS e IOSS",
    titleShort: "OSS / IOSS",
    description:
      "IVA sulle vendite a consumatori in altri Paesi UE, per Paese e aliquota, con le rettifiche dei periodi precedenti e un CSV per la dichiarazione.",
    success: "Dati OSS pronti",
    currentPeriod: "Periodo attuale",
    openCustomers: "Apri i clienti",
    missingCountry:
      "In {{count}} vendite manca il paese del cliente. Aggiungilo a questi clienti, altrimenti qui può mancare IVA.",
    noSupplies:
      "Nessuna vendita a consumatori in altri Paesi UE in questo periodo.",
    rateMismatch:
      "L'aliquota è diversa da quella ordinaria. Verifica che spetti un'aliquota ridotta.",
  },
  withholdingList: {
    title: "Registro delle ritenute alla fonte",
    titleShort: "Ritenute alla fonte",
    description:
      "Le ritenute sui pagamenti all'estero ancora da versare e quelle subite che puoi scomputare.",
    success: "Registro caricato",
    empty: "Nessuna ritenuta registrata.",
    emptyHint:
      "Imposta trattenuta sui pagamenti all’estero. Registra un pagamento per vedere aliquota, imposta e scadenza.",
    add: "Registra un pagamento",
  },
  withholdingGet: {
    title: "Ritenuta alla fonte",
    titleShort: "Ritenuta",
    description:
      "Un pagamento con l’imposta trattenuta, la scadenza e se è chiuso.",
    success: "Ritenuta caricata",
    markPaid: "Segna come versata",
    markCredited: "Segna come detratta",
    markOffset: "Segna come compensata",
    correct: "Correggi",
    reverse: "Annulla voce",
    reversedOn: "Annullata il {{date}}",
    counterEntry: "Storno",
    counterEntryHelp:
      "Annulla una voce già regolata. L’Erario ti deve questo importo o lo compensa.",
    openCounterEntry: "Apri lo storno",
    originalEntry: "Apri la voce originale",
    replacedEntry: "Apri la voce sostituita",
    correctedEntry: "Apri la voce corretta",
  },
  withholdingCreate: {
    title: "Registra una ritenuta",
    titleShort: "Registra",
    description:
      "Inserisci il pagamento. L'aliquota deriva dalle regole del tuo Paese, da una convenzione contro le doppie imposizioni o da un'esenzione; ritenuta e scadenza le calcoliamo noi.",
    success: "Ritenuta registrata",
    submit: "Registra",
  },
  withholdingCorrect: {
    title: "Correggi la voce",
    description:
      "Correggi i dati e salva. La voce originale resta visibile come annullata. Se la ritenuta è già stata versata o scomputata, uno storno compensa l’importo e resta da regolare solo la differenza.",
    submit: "Salva correzione",
  },
  withholdingReverse: {
    title: "Annulla questa voce",
    titleShort: "Annulla",
    description:
      "Se la ritenuta è ancora da regolare, la voce viene annullata. Se è già stata versata o scomputata, la voce viene conservata e uno storno compensa l’importo. Non viene cancellato nulla.",
    success: "Voce annullata",
    submit: "Annulla voce",
  },
  withholdingRemit: {
    title: "Segna come versata o scomputata",
    titleShort: "Chiudi",
    description:
      "Indica quando la ritenuta è stata versata all'Erario, o in quale dichiarazione hai scomputato la ritenuta subita.",
    success: "Registrazione chiusa",
    submit: "Salva",
  },
  draft: {
    title: "Bozza per il tuo commercialista",
    notice:
      "Aliquote e regole sono una bozza. Falle verificare dal tuo commercialista prima di dichiarare o pagare.",
  },
  errors: {
    validation: {
      title: "Dati non validi",
      description: "Controlla i campi e riprova.",
    },
    unauthorized: {
      title: "Accesso non effettuato",
      description: "Accedi per usare i registri fiscali.",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Il tuo ruolo in questa azienda non lo consente.",
    },
    notFound: {
      title: "Non trovato",
      description: "Azienda o registrazione non trovata.",
    },
    conflict: {
      title: "Conflitto",
      description: "I dati sono cambiati nel frattempo. Ricarica e riprova.",
    },
    network: {
      title: "Errore di rete",
      description: "Server non raggiungibile. Riprova.",
    },
    server: {
      title: "Errore del server",
      description:
        "Qualcosa è andato storto da parte nostra. Riprova tra poco.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Si è verificato un errore imprevisto.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salva o annulla le modifiche prima di uscire.",
    },
    noCountry: "Imposta prima il Paese dell'azienda.",
    periodFormat:
      "Indica un trimestre come 2026-Q3, o un mese come 2026-10 per il regime importazioni.",
    schemeNotApplicable:
      "Questo regime non si applica a un'azienda stabilita in {{country}}.",
    tooMany: "Troppi documenti in questo periodo. Scegli un periodo più breve.",
    noRate:
      "In {{country}} non esiste un'aliquota di legge per questo reddito. Inserisci l'aliquota trattenuta.",
    treatyAboveStatutory:
      "L'aliquota convenzionale non può superare quella di legge.",
    certificateRequired:
      "Per un'aliquota convenzionale o un'esenzione serve il riferimento del certificato di residenza fiscale o del provvedimento.",
    manualRateRequired:
      "Inserisci l'aliquota che il sostituto ti ha trattenuto.",
    notConfigured:
      "Le regole sulle ritenute per {{country}} non sono ancora configurate. Inserisci a mano l'aliquota trattenuta.",
    alreadySettled: "Questa registrazione è già chiusa.",
    reasonRequired: "Indica che cosa era sbagliato nella vecchia voce.",
    alreadyReversed: "Questa voce è già annullata oppure è uno storno.",
  },
};
