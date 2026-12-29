import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    compliance: "conformità",
    contacts: "contatti",
    verification: "verifica",
  },
  enums: {
    checkKind: {
      vies: "Partita IVA UE (VIES)",
      vatRegistration: "Posizione IVA",
      bankAccount: "Conto bancario pubblicato",
      legalEntity: "Registro delle imprese",
      financialStatements: "Bilanci depositati",
      taxDebtor: "Elenco dei debitori fiscali",
      insolvency: "Registro delle insolvenze",
    },
    status: {
      verified: "Verificato",
      notRegistered: "Non registrato",
      warning: "Avviso",
      unavailable: "Registro non raggiungibile",
      notConfigured: "Non disponibile per questo paese",
      missingIdentifier: "Identificativo mancante",
    },
    provider: {
      euVies: "VIES (UE)",
      czAdis: "Registro IVA ceco (ADIS)",
      czAres: "Registro imprese ceco (ARES)",
      czIsir: "Registro insolvenze ceco (ISIR)",
      skRpo: "Registro persone giuridiche slovacco (RPO)",
      skRuz: "Registro bilanci slovacco (RÚZ)",
      skFsDebtors:
        "Elenco debitori fiscali slovacco (amministrazione finanziaria)",
      none: "Nessuna fonte",
    },
    notConfiguredReason: {
      country:
        "Per questo paese non è ancora collegato un registro pubblico gratuito.",
      keyRequired:
        "Il registro richiede una chiave di accesso registrata, non ancora configurata.",
      noFreeSource:
        "Questo paese non ha un registro pubblico gratuito per questa verifica.",
    },
  },
  fields: {
    companyId: "Azienda",
    partnerId: "Contatto",
    checkKinds: "Verifiche",
    checkKind: "Verifica",
    status: "Esito",
    provider: "Registro",
    subject: "Identificativo verificato",
    checkedAt: "Verificato il",
    sourceDate: "Dati del registro al",
    partnerName: "Contatto",
    country: "Paese",
    results: "Esiti",
    checked: "Verifiche eseguite",
    stored: "Esiti salvati",
    vendorsOnly: "Solo fornitori",
    olderThanDays: "Riverifica esiti più vecchi di (giorni)",
    limit: "Contatti per esecuzione",
    partnersChecked: "Contatti verificati",
    partnersRemaining: "Contatti ancora da verificare",
    onlyLatest: "Solo ultimo esito",
    stale: "Da riverificare",
    total: "Totale",
    items: "Esiti delle verifiche",
    warnings: "Avvisi",
    finding: "Anomalia",
  },
  placeholders: {
    olderThanDays: "30",
    limit: "20",
  },
  details: {
    registryName: "Nome nel registro",
    registryAddress: "Indirizzo nel registro",
    registeredSince: "Iscritta dal",
    terminatedOn: "Cessata il",
    legalForm: "Forma giuridica",
    nameMatches: "Il nome corrisponde al contatto",
    unreliablePayer: "Soggetto IVA inaffidabile",
    publishedIbans: "Conti bancari pubblicati",
    partnerIban: "Conto bancario del contatto",
    debtAmount: "Debito fiscale in elenco",
    lastStatementPeriodEnd: "Ultimo bilancio per l'esercizio chiuso il",
    lastStatementFiledOn: "Depositato il",
    statementCount: "Bilanci depositati",
    proceedings: "Procedure di insolvenza",
    activeProceedings: "Procedure aperte",
    consultationNumber: "Numero di consultazione VIES",
    errorCode: "Risposta del registro",
    attribution: "Fonte e licenza",
    notConfiguredReason: "Perché la verifica non è partita",
    yes: "Sì",
    no: "No",
    none: "Nessuno",
  },
  warnings: {
    unpublishedIban:
      "Il conto bancario di questo contatto non è nell'elenco pubblicato. Se lo paghi, potresti rispondere dell'IVA del fornitore.",
    unreliablePayer:
      "L'amministrazione fiscale considera questo fornitore un soggetto IVA inaffidabile.",
    terminated: "Secondo il registro questa impresa è cessata.",
    debtorListed:
      "Questo contatto è nell'elenco pubblicato dei debitori fiscali.",
    activeInsolvency:
      "Il registro delle insolvenze mostra una procedura aperta.",
    noRecentStatement:
      "Negli ultimi due anni non è stato depositato alcun bilancio.",
    nameMismatch:
      "Il nome nel registro è diverso da quello del contatto. Controlla che sia l'impresa giusta.",
  },
  check: {
    title: "Verifica un contatto nei registri pubblici",
    titleShort: "Verifica contatto",
    description:
      "Controlla un cliente o fornitore nei registri pubblici gratuiti del suo paese: partita IVA UE, posizione IVA, conti pubblicati, registro imprese, bilanci depositati, debitori fiscali e insolvenza. Ogni esito viene salvato con la data.",
    success: "Contatto verificato",
    action: "Avvia le verifiche",
    empty: "Nessuna verifica eseguita finora.",
  },
  list: {
    title: "Verifica dei contatti nei registri",
    titleShort: "Esiti delle verifiche",
    description:
      "Ultimi esiti dei registri pubblici per clienti e fornitori, avvisi in cima.",
    success: "Esiti caricati",
    empty: "Nessun contatto verificato finora",
    emptyHint:
      "Verifica un cliente o un fornitore nei registri pubblici del suo paese.",
    recheckAction: "Riverifica i fornitori",
    verifyAction: "Verifica un contatto",
  },
  record: {
    title: "Contatto nei registri",
    description: "L'ultima risposta di ogni registro pubblico.",
    openContact: "Apri contatto",
    checkAgain: "Verifica di nuovo",
  },
  recheck: {
    title: "Riverifica i fornitori nei registri pubblici",
    titleShort: "Riverifica fornitori",
    description:
      "Ripete le verifiche per i contatti il cui ultimo esito manca o supera il limite. Da fare prima di ogni distinta di pagamento.",
    success: "Riverifica completata",
    action: "Riverifica ora",
  },
  errors: {
    validation: {
      title: "Dati non validi",
      description: "Controlla i campi e riprova.",
    },
    unauthorized: {
      title: "Accesso non effettuato",
      description: "Accedi per verificare i contatti.",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Non hai i permessi per i contatti di questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description: "Contatto non trovato.",
    },
    conflict: {
      title: "Conflitto",
      description: "I dati sono cambiati nel frattempo. Ricarica e riprova.",
    },
    network: {
      title: "Errore di rete",
      description: "Il server non è raggiungibile. Riprova.",
    },
    server: {
      title: "Errore del server",
      description: "La verifica non è riuscita per un errore imprevisto.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Si è verificato un errore imprevisto.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salva o annulla le modifiche prima di uscire.",
    },
    partnerNotFound: "Contatto non trovato in questa azienda.",
  },
};
