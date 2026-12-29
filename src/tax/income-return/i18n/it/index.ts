import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Dichiarazione dei redditi",
  description:
    "Prepara un prospetto dai movimenti contabili o dal registro di cassa e documenta le voci mancanti.",
  worksheet: "Prospetto per la dichiarazione dei redditi",
  xmlWithheld:
    "Per questo prospetto non è disponibile un file XML da presentare.",
  instructions: "Istruzioni ufficiali",
  download: "Scarica prospetto",
  copy: "Copia prospetto",
  copied: "Prospetto copiato",
  copyError: "Impossibile copiare il prospetto",
  trace: "Importi e fonti",
  remaining: "Controlli prima della presentazione",
  template: "Inserisci il modello dei giustificativi",
  personalHelp:
    "Solo il titolare attivo dell’impresa può preparare un prospetto personale. Usa i riferimenti dei documenti senza identificativi personali.",
  prepare: "Prepara prospetto",
  fields: {
    company: "Impresa",
    year: "Anno fiscale solare",
    taxpayer: "Contribuente",
    kind: "Tipo di dichiarazione",
    evidence: "Documentazione",
    evidenceHelp:
      "Dati JSON facoltativi. Usa un riferimento univoco a documento e voce per ogni importo. Un elenco vuoto con riferimento di verifica conferma lo zero. Per il forfait usa flat, lo stato IVA none o partYear e i riferimenti di idoneità e dei contributi versati.",
  },
  kind: {
    original: "Dichiarazione originaria",
    corrective: "Correttiva entro il termine",
    supplementary: "Integrativa dopo il termine",
  },
  taxpayer: {
    corporation: "Persona giuridica",
    self: "I miei redditi da lavoro autonomo",
  },
  errors: {
    forbidden: "Non hai accesso a questa impresa o a questo contribuente.",
    invalid: "Controlla l’ambito, gli anni e i riferimenti duplicati.",
    evidence: "Controlla il formato, gli importi e i riferimenti obbligatori.",
    server: "Non è stato possibile preparare il prospetto.",
  },
  sources: {
    ledger: "Libro mastro contabilizzato",
    register: "Registro fiscale di cassa",
    document: "Riferimento del documento",
    calculation: "Calcolo",
    law: "Norma fiscale",
  },
  lines: {
    postedRevenue: "Ricavi contabilizzati",
    postedExpenses: "Costi contabilizzati",
    postedResult: "Risultato contabilizzato",
    profitBeforeTax: "Risultato contabile prima delle imposte",
    adjustment: "Rettifica fiscale",
    taxBase: "Base imponibile prima delle perdite",
    currentLoss: "Perdita fiscale dell’anno",
    priorLoss: "Perdita pregressa deducibile",
    afterLoss: "Base dopo il riporto delle perdite",
    taxableRevenue: "Ricavi imponibili per individuare l’aliquota",
    corporateRate: "Aliquota per le società",
    computedTax: "Imposta prima di agevolazioni e crediti",
    minimumTax: "Imposta minima applicabile",
    taxAdvances: "Acconti d’imposta documentati",
    settlementBeforeOtherCredits:
      "Saldo prima di altri crediti e imposte speciali",
    cashIncome: "Incassi imponibili del registro di cassa",
    cashExpenses: "Spese deducibili registrate",
    unclassifiedIncome: "Altri incassi da classificare",
    flatExpense: "Spese forfettarie",
    paidInsurance: "Contributi obbligatori versati",
    businessBase: "Base dell’attività prima delle deduzioni personali",
    businessLoss: "Perdita fiscale dell’attività",
    businessRate: "Aliquote per i redditi da attività autonoma",
    businessBracketCeiling:
      "Limite dell’imponibile dell’attività per lo scaglione del 19%",
  },
  blockers: {
    ledgerPeriods:
      "Verifica che la data di ogni registrazione contabile rientri nel periodo assegnato alla società.",
    ledgerBalance:
      "Verifica che Dare e Avere quadrino in valuta funzionale per ogni registrazione contabile.",
    ledgerTaxAccounts:
      "Verifica i conti delle imposte sul reddito e i trasferimenti di utili o perdite ai soci.",
    corporatePeriod:
      "Documenta le date esatte del periodo d’imposta. Il calcolo copre dal 1° gennaio al 31 dicembre.",
    cashVatConflict:
      "Riconcilia lo stato IVA dichiarato con i regimi registrati dall’impresa per l’intero anno.",
    unsupportedCountry:
      "Il profilo del Paese fornisce i dati di origine. Procurati il modello e le aliquote locali.",
    unsupportedYear:
      "Usa il modello e le regole dell’anno scelto. Il calcolo slovacco copre il 2025.",
    nonCalendar:
      "Fai verificare da un professionista la dichiarazione dell’esercizio non solare.",
    corporateScope:
      "Documenta lo status di società ordinaria residente in Slovacchia con contabilità in partita doppia.",
    openBooks:
      "Sistema le registrazioni in bozza e chiudi tutti i periodi contabili dell’anno.",
    ledgerReview:
      "Indica la verifica finale del mastro e conferma i conti delle imposte sul reddito.",
    mixedCurrency:
      "Riconcilia le valute e conferma gli importi in valuta funzionale.",
    noLedger: "Contabilizza e riconcilia ricavi e costi dell’anno selezionato.",
    reconciliation:
      "Documenta tutte le rettifiche e verifica regimi speciali, benefici, voci estere e deduzioni.",
    revenueReview:
      "Riconcilia i ricavi imponibili al rigo 560 separatamente dai ricavi contabili.",
    lossReview:
      "Indica le dichiarazioni presentate e conferma le perdite residue o l’assenza di perdite.",
    lossEligibility:
      "Fai esaminare le perdite scadute, particolari o di esercizi parziali.",
    minimumTaxReview: "Documenta l’imposta minima intera, dimezzata o esente.",
    advancesReview:
      "Abbina gli acconti alle prove di pagamento e conferma eventuali rimborsi o il saldo zero.",
    corporateFiling:
      "Fai verificare da un professionista identità, sezioni e allegati nel portale ufficiale.",
    cashReview:
      "Documenta il contribuente, i redditi completi dell’attività e il metodo delle spese.",
    noCashMethod:
      "Verifica il metodo annuale e il registro di cassa dell’impresa.",
    cashMethodMismatch:
      "Riconcilia metodo di registrazione e Paese prima del calcolo.",
    cashInsuranceOverlap:
      "Usa una sola fonte per i contributi pagati, il registro o i giustificativi separati.",
    personalEmployment:
      "Raccogli certificazioni di lavoro dipendente e ritenute di cui al § 5.",
    personalRentalRoyalties:
      "Verifica locazioni e diritti d’autore di cui al § 6, commi 3 e 4.",
    personalCapital: "Verifica i redditi di capitale di cui al § 7.",
    personalOther:
      "Verifica gli altri redditi personali imponibili di cui al § 8.",
    personalForeignSpecial:
      "Verifica redditi esteri, dividendi e basi imponibili speciali.",
    personalAllowances:
      "Verifica franchigie, crediti, deduzioni, agevolazioni e scomputi di imposte estere.",
    personalFiling:
      "Completa i dati anagrafici, le sezioni personali e gli allegati nel portale ufficiale.",
    previousReturn:
      "Indica l’ultima dichiarazione dello stesso contribuente per lo stesso anno.",
    correctiveFiling:
      "Verifica il termine e confronta la correttiva con l’ultima dichiarazione presentata.",
    supplementaryFiling:
      "Registra la data della scoperta e riconcilia le variazioni con l’ultima imposta accertata.",
  },
};
