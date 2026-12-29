import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    tax: "imposte",
    vat: "IVA",
    advances: "acconti d'imposta",
  },
  kind: {
    MOVABLE: "Bene mobile (macchinario, veicolo, attrezzatura)",
    IMMOVABLE: "Fabbricato o terreno",
  },
  frequency: {
    NONE: "Nessun acconto",
    QUARTERLY: "Trimestrale",
    MONTHLY: "Mensile",
  },
  fields: {
    companyId: "Azienda",
    taxYear: "Anno d'imposta",
    baseYear: "Anno di riferimento",
    baseYearHelp:
      "Anno dell'ultima imposta determinata su cui si basano gli acconti. Di solito l'anno precedente.",
    baseTax: "Imposta dell'anno di riferimento",
    baseTaxHelp:
      "Imposta sul reddito dell'anno di riferimento, prima di scalare gli acconti versati.",
    taxableSupplies: "Volume d'affari imponibile",
    exemptSupplies: "Operazioni esenti senza detrazione",
    provisionalPercent: "Percentuale usata durante l'anno (%)",
    provisionalPercentHelp:
      "La quota detraibile applicata nelle liquidazioni di quest'anno, di solito il pro rata definitivo dell'anno scorso.",
    mixedInputVat: "IVA sugli acquisti a uso promiscuo",
    kind: "Tipo di bene",
    acquisitionYear: "Anno di entrata in funzione",
    initialInputVat: "IVA pagata all'acquisto",
    initialDeductionPercent: "Quota detratta all'acquisto (%)",
    adjustmentYear: "Anno da verificare",
    currentDeductionPercent: "Quota detraibile in quell'anno (%)",
    profileId: "Regole del paese",
    legalBasis: "Base normativa",
    currency: "Valuta",
    frequency: "Cadenza dei versamenti",
    upliftPercent: "Maggiorazione (%)",
    annualAdvance: "Acconti dell'anno",
    instalments: "Piano dei versamenti",
    number: "N.",
    dueDate: "Scadenza",
    amount: "Importo",
    rawPercent: "Quota esatta (%)",
    finalPercent: "Pro rata definitivo (%)",
    provisionalDeduction: "Detratto durante l'anno",
    finalDeduction: "Detraibile per l'anno",
    adjustment: "Rettifica",
    periodYears: "Periodo di rettifica (anni)",
    yearNumber: "Anno del periodo",
    annualShare: "IVA per anno",
    changePoints: "Variazione (punti percentuali)",
    calculatedAdjustment: "Rettifica calcolata",
    belowMateriality: "Sotto la soglia di irrilevanza",
    remainingYears: "Anni ancora da verificare",
    year: "Anno",
  },
  advances: {
    title: "Piano degli acconti d'imposta",
    titleShort: "Acconti d'imposta",
    description:
      "Consulta importi, frequenza e scadenze degli acconti in base all’imposta dell’anno scorso.",
    success: "Piano calcolato",
    calculate: "Calcola il piano",
    noAdvances:
      "Nessun acconto dovuto: l'imposta resta sotto la soglia per gli acconti.",
  },
  coefficient: {
    title: "Pro rata di detrazione IVA",
    titleShort: "Pro rata IVA",
    description:
      "Ripartisce l'IVA sugli acquisti usati per operazioni imponibili ed esenti e mostra la rettifica di fine anno.",
    success: "Pro rata calcolato",
    calculate: "Calcola il pro rata",
    deductMore:
      "Detrai altri {{amount}} di IVA nell’ultima liquidazione dell’anno.",
    payBack: "Versa {{amount}} di IVA nell’ultima liquidazione dell’anno.",
    noChange: "Nessuna rettifica di fine anno.",
  },
  capitalGoods: {
    asset: "Cespite",
    assetHelp: "L’anno di entrata in funzione viene dal registro dei cespiti.",
    openAsset: "Apri il cespite",
    removeAsset: "Cancella la selezione",
    title: "Rettifica IVA sui beni ammortizzabili",
    titleShort: "Rettifica IVA beni",
    description:
      "Verifica se l'IVA detratta su macchinario, veicolo o fabbricato va rettificata perché il suo uso imponibile è cambiato.",
    success: "Rettifica calcolata",
    calculate: "Calcola la rettifica",
    outsidePeriod:
      "Il {{year}} è fuori dal periodo di rettifica. Nessuna rettifica per quest'anno.",
    belowMateriality:
      "La rettifica di {{amount}} resta sotto la soglia di irrilevanza e non si registra.",
    deductMore: "Per il {{year}} detrai altri {{amount}} di IVA.",
    payBack: "Per il {{year}} versa {{amount}} di IVA.",
    noChange: "Uso invariato. Nessuna rettifica per il {{year}}.",
  },
  draft: {
    title: "Bozza per il tuo commercialista",
    notice:
      "Queste cifre si basano su regole provvisorie per il tuo Paese. Falle controllare dal tuo commercialista prima di presentare la dichiarazione o pagare.",
  },
  errors: {
    assetNotFound: "Il cespite non risulta nel registro di questa azienda.",
    assetFirstUseRequired:
      "Registra la data di entrata in funzione per usare il cespite nel calcolo.",
    firstUseYearRequired:
      "Inserisci l’anno di primo utilizzo o seleziona un cespite.",
    validation: {
      title: "Dati non validi",
      description: "Controlla i campi e riprova.",
    },
    unauthorized: {
      title: "Accesso non effettuato",
      description: "Accedi per usare i calcoli fiscali.",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Non hai accesso ai calcoli fiscali di questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description: "Azienda non trovata.",
    },
    conflict: {
      title: "Conflitto",
      description: "I dati sono cambiati nel frattempo. Ricaricali e riprova.",
    },
    network: {
      title: "Errore di rete",
      description: "Server non raggiungibile. Riprova.",
    },
    server: {
      title: "Errore del server",
      description: "Il calcolo è fallito in modo imprevisto.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Si è verificato un errore imprevisto.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salva o annulla le modifiche prima di uscire.",
    },
    notConfigured:
      "Questi calcoli fiscali non sono ancora configurati per il paese di questa azienda.",
    notConfiguredCurrency:
      "Questi calcoli fiscali valgono solo per aziende che tengono la contabilità in {{currency}}.",
    noSupplies:
      "Inserisci operazioni imponibili o esenti di importo superiore a zero.",
    baseYearAfterTaxYear:
      "L'anno di riferimento deve precedere l'anno d'imposta.",
  },
};
