import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "Cespiti",
    taxPlan: "Ammortamento fiscale",
  },
  method: {
    STRAIGHT_LINE: "A quote costanti",
    ACCELERATED: "Accelerato (SK §28)",
  },
  group: {
    GROUP_0: "Gruppo 0 (2 anni)",
    GROUP_1: "Gruppo 1 (4 anni)",
    GROUP_2: "Gruppo 2 (6 anni)",
    GROUP_3: "Gruppo 3 (8 anni)",
    GROUP_4: "Gruppo 4 (12 anni)",
    GROUP_5: "Gruppo 5 (20 anni)",
    GROUP_6: "Gruppo 6 (40 anni)",
    CUSTOM: "Vita utile personalizzata",
  },
  country: {
    SK: "Slovacchia (Legge 595/2003)",
    DE: "Germania (EStG / AfA)",
    AT: "Austria (EStG)",
    XX: "Generico a quote costanti",
  },
  bookSource: {
    POSTED: "Ammortamento registrato",
    BOOK_PLAN: "Piano civilistico",
    NONE: "Nessun ammortamento civilistico",
  },
  adjustment: {
    ADD_BACK: "Variazione in aumento",
    DEDUCTION: "Variazione in diminuzione",
    NEUTRAL: "Nessuna differenza",
  },
  status: {
    DRAFT_NEEDS_ACCOUNTANT_REVIEW: "Bozza - richiede approvazione contabile",
    ACTIVE: "Attivo",
    INTERRUPTED: "Sospeso",
    UNCONFIGURED: "Non configurato",
  },
  fields: {
    companyId: "Azienda",
    assetId: "Cespite",
    fiscalYear: "Esercizio fiscale",
    countryProfile: "Profilo paese",
    taxGroup: "Gruppo fiscale",
    usefulLifeYears: "Vita utile (anni)",
    taxMethod: "Metodo fiscale",
    taxCostBasisCents: "Base fiscale (centesimi)",
    taxStartYear: "Anno iniziale",
    taxStartMonth: "Mese iniziale (1–12)",
    interruptedYears: "Anni sospesi",
    notes: "Note",
    verificationStatus: "Stato verifica",
    disclaimer: "Avvertenza legale",
    reconciliationSummary: "Riepilogo riconciliazione",
    assets: "Cespiti",
    schedule: "Piano fiscale",
    taxCostBasis: "Base fiscale",
  },
  placeholders: {
    interruptedYears: "Anni separati da virgola (es. 2027, 2028)",
    notes: "Evidenza di classificazione o nota del commercialista",
  },
  list: {
    title: "Ammortamento fiscale e riconciliazione civilistico / fiscale",
    titleShort: "Ammortamento fiscale",
    description:
      "Piani di ammortamento fiscale per paese, sospensioni e riconciliazione annuale.",
    success: "Piani fiscali caricati",
    back: "Indietro",
    configureAction: "Configura profilo fiscale",
    lifecycleAction: "Registrazioni ciclo di vita",
    disclaimerTitle: "Approvazione del contabile richiesta",
    reconciliationTitle: "Riconciliazione annuale civilistico vs. fiscale",
    scheduleTitle: "Piano annuale di ammortamento fiscale",
    selectAssetPrompt:
      "Seleziona un cespite per consultare il relativo piano fiscale annuale.",
    emptyTitle: "Nessun cespite in questa azienda",
    emptyDescription:
      "Crea prima i cespiti, poi configura i relativi profili fiscali.",
    noProfileYet: "Profilo fiscale non ancora configurato per questo cespite.",
    metrics: {
      totalBook: "Ammortamento civilistico",
      totalTax: "Ammortamento fiscale",
      netDelta: "Differenza civilistico − fiscale",
      configured: "Cespiti con piano fiscale",
      allAssets: "Cespiti in totale: {{count}}",
    },
    columns: {
      asset: "Cespite",
      profile: "Gruppo e metodo",
      bookCharge: "Civilistico",
      taxCharge: "Fiscale",
      delta: "Delta C − F",
      adjustment: "Impatto fiscale",
      actions: "Azioni",
    },
    scheduleColumns: {
      year: "Anno",
      activeYear: "Anno attivo",
      openingValue: "Valore iniziale",
      improvement: "Miglioria tecnica",
      taxCharge: "Quota fiscale",
      accumulated: "Fondo accumulato",
      closingValue: "Valore residuo",
      status: "Stato",
    },
  },
  configure: {
    title: "Configura profilo di ammortamento fiscale",
    titleShort: "Profilo fiscale",
    description:
      "Imposta gruppo fiscale, metodo, base fiscale, periodo iniziale ed eventuali anni sospesi.",
    success: "Profilo fiscale salvato",
    submitAction: "Salva profilo fiscale",
    viewListAction: "Visualizza riconciliazione",
    previewTitle: "Anteprima deterministica del piano",
    savedTitle: "Profilo fiscale salvato",
    interruptedYearsHelp:
      "Anni di sospensione separati da virgola (l'anno 1 non può essere sospeso).",
  },
  errors: {
    validation: {
      title: "Profilo fiscale non valido",
      description:
        "Verifica profilo paese, gruppo, metodo, inizio e anni sospesi.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per consultare o configurare i piani fiscali.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "È richiesto il ruolo contabile per configurare i profili fiscali.",
    },
    notFound: {
      title: "Cespite non trovato",
      description: "Il cespite selezionato non esiste in questa azienda.",
    },
    conflict: {
      title: "Conflitto di configurazione",
      description: "Impossibile aggiornare il profilo fiscale.",
    },
    server: {
      title: "Errore piano fiscale",
      description: "Impossibile calcolare o salvare il piano fiscale.",
    },
    network: {
      title: "Errore di rete",
      description: "Impossibile contattare il server. Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Si è verificato un errore imprevisto.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate al profilo fiscale.",
    },
    invalidCostBasis: "Inserisci un importo maggiore di 0.",
    invalidStartYear: "L'anno iniziale deve essere compreso tra 1900 e 2999.",
    invalidStartMonth: "Il mese iniziale deve essere compreso tra 1 e 12.",
    invalidUsefulLife: "La vita utile deve essere un intero tra 1 e 100 anni.",
    statutoryLifeMismatch:
      "La vita utile deve corrispondere al gruppo fiscale slovacco.",
    acceleratedNotEligible:
      "L'ammortamento accelerato è consentito solo per i gruppi slovacchi 2 e 3 (Legge 595/2003 §28).",
    interruptionYearOneForbidden:
      "L'ammortamento fiscale non può essere sospeso nel primo anno.",
    interruptionBeforeStart:
      "Gli anni sospesi non possono precedere l'anno iniziale.",
    invalidInterruptedYear:
      "Gli anni sospesi devono essere anni civili validi.",
  },
};
