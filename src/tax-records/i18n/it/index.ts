import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  back: "Indietro",
  save: "Salva",
  fields: {
    company: "Impresa",
    year: "Anno solare",
    month: "Mese",
    monthHelp: "Lascia il campo vuoto per vedere l’intero anno solare.",
    page: "Pagina",
    id: "ID della registrazione",
    cashDate: "Data di incasso o pagamento",
    classification: "Classificazione",
    amount: "Importo",
    amountHelp:
      "Inserisci un importo positivo con al massimo quattro decimali. Usa il punto decimale.",
    currency: "Codice valuta",
    reference: "Riferimento del giustificativo",
    referenceHelp:
      "Indica un riferimento a una ricevuta, un pagamento bancario o un documento. Usane uno distinto per ogni pagamento o quota.",
    from: "Dal",
    until: "Prima del",
    method: "Metodo del registro",
    wholeYear: "Tutto l’anno",
  },
  methods: {
    actual: "Spese effettive",
    flatRate: "Deduzione forfettaria",
  },
  classes: {
    taxableIncome: "Entrata imponibile",
    otherIncome: "Altra entrata",
    deductible: "Spesa deducibile",
    nonDeductible: "Spesa non deducibile",
    paidContribution: "Contributi versati deducibili",
  },
  list: {
    title: "Registro fiscale",
    description:
      "Registra incassi e pagamenti. Consulta i totali per mese o anno solare.",
    ledger:
      "Il metodo vale per le registrazioni manuali. Fatture, banca e cassa continuano a usare il giornale contabile esistente.",
    total: "Registrazioni trovate",
    legalSources: "Testo di legge ufficiale",
    sourceLink:
      "Legge slovacca sulle imposte sui redditi, versione {{version}}",
    transactions: "Incassi e pagamenti",
    recordCount: "Registrazioni trovate: {{count}}",
    chooseCompany: "Scegli l’impresa di cui vuoi consultare il registro.",
    empty: "Nessuna registrazione in questo periodo",
    emptyHint:
      "Inserisci ogni incasso e pagamento con la data e il riferimento della ricevuta.",
    noMethod: "Scegli il metodo di registrazione per quest’anno.",
    summary: "Totali per valuta",
    income: "Totale delle entrate incassate",
    taxableIncome: "Entrate imponibili incassate",
    flatRateConditional:
      "Il profilo slovacco prevede la deduzione forfettaria del 2026 per le persone fisiche che soddisfano i requisiti.",
    flatRateUnverified:
      "Per il Paese dell’impresa e l’anno scelto le regole del forfait non sono state verificate. Puoi registrare manualmente le spese effettive.",
    estimate: "Stima annuale del forfait",
    estimateScope:
      "La stima si basa sui pagamenti registrati qui e sulla tua conferma dei requisiti. Usa le registrazioni complete per preparare la dichiarazione.",
    estimateBlocked:
      "Stima non disponibile. Controlla il profilo del Paese e verifica se le entrate o i contributi ammessi richiedono una conversione verificata in EUR.",
    annualOnly: "Cancella il mese per vedere la stima annuale del forfait.",
    allowance: "Importo forfettario",
    deduction: "Deduzione totale stimata",
  },
  method: {
    title: "Scegli il metodo di registrazione",
    description:
      "Scegli il metodo una volta per anno solare. Registra qui incassi e pagamenti.",
    confirmEligibility:
      "Confermo di soddisfare i requisiti per tutto l’anno scelto",
    eligibilityDetails:
      "Conferma di essere una persona fisica con redditi di cui all’articolo 6, comma 1 o 2, nell’anno solare ordinario, di essere stato soggetto passivo IVA al massimo per una parte dell’anno e di applicare il forfait a quei redditi.",
    eligibilityReference: "Riferimento del documento sui requisiti",
    saved: "Metodo di registrazione salvato",
  },
  entry: {
    title: "Aggiungi un incasso o un pagamento",
    description:
      "Indica il giorno dell’incasso o del pagamento e il giustificativo.",
    eligibleIncomeHelp:
      "Includi solo le entrate imponibili di cui all’articolo 6, comma 1 o 2.",
    contributionHelp:
      "Usa questa categoria per contributi previdenziali o sanitari obbligatori, versati e documentati, legati ai redditi ammessi e mai dedotti in periodi precedenti.",
    saved: "Registrazione salvata",
  },
  errors: {
    invalid: "Controlla data, importo e riferimento del giustificativo.",
    forbidden:
      "Per questa operazione devi far parte dell’impresa e avere l’autorizzazione necessaria.",
    methodRequired:
      "Un amministratore dell’impresa deve scegliere il metodo per l’anno di questo pagamento.",
    methodConflict:
      "Per quest’anno esiste già un’altra scelta o un altro giustificativo.",
    server: "Non è stato possibile elaborare il registro fiscale.",
    unsaved: "Salva o scarta le modifiche prima di uscire.",
    profile:
      "Il forfait non è disponibile per il Paese dell’impresa e l’anno scelto.",
    eligibility: "Conferma i requisiti del forfait e indica il giustificativo.",
    classification: "Questa categoria non è disponibile per il metodo scelto.",
    centPrecision:
      "Usa al massimo due decimali per entrate e contributi ammessi in EUR.",
  },
};
