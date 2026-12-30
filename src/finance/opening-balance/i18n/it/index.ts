import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Saldi di apertura",
  title: "Saldi di apertura",
  description:
    "Importa i saldi e le fatture aperte dal tuo vecchio gestionale. Avrai una sola scrittura di apertura alla data di avvio e potrai incassare o pagare le partite aperte.",
  bank: {
    title: "Inserisci il saldo iniziale in banca",
    help: "Indica quanto hai già versato sul conto dell’azienda. Se stai trasferendo una contabilità esistente, usa l’importazione completa.",
    account: "Conto bancario",
    funding: "Da dove arriva il denaro?",
    fundingHelp:
      "Scegli se avevi promesso di versare questa somma alla nascita dell’impresa o se l’hai aggiunta come denaro tuo.",
    foundingMoney: "Somma promessa alla nascita dell’impresa ({{account}})",
    additionalMoney: "Denaro tuo versato in più ({{account}})",
    ownerFunds: "Denaro tuo versato ({{account}})",
    chooseFunding: "Scegli il tipo di versamento",
    chooseAccount: "Scegli il conto bancario",
    amount: "Importo in banca",
    amountError: "Inserisci un importo maggiore di zero, per esempio 125,50.",
    date: "Saldo al",
    dateError: "Inserisci la data a cui si riferisce l’importo.",
    save: "Salva il saldo iniziale",
    saved: "Saldo bancario salvato: {{amount}}",
    next: "Ora aggiungi la merce che hai già in magazzino. Poi crea la tua prima fattura.",
    stock: "Inserisci la merce in magazzino",
    loadError: "Impossibile caricare i conti bancari",
    retry: "Riprova",
    unavailable: "Il conto bancario va ancora configurato",
    unavailableHint:
      "Prima prepara la contabilità. Poi inserisci l’importo in banca.",
    fullImport: "Importa saldi e fatture non pagate",
  },
  previewTitle: "Verifica saldi di apertura",
  previewDescription:
    "Confronta il bilancio di verifica e le partite aperte con il piano dei conti. Non viene salvato nulla.",
  applyTitle: "Registra saldi di apertura",
  applyDescription:
    "Registra la scrittura di apertura e crea in un unico passaggio le fatture attive e passive aperte.",
  reverseTitle: "Storna saldi di apertura",
  reverseDescription:
    "Storna la scrittura di apertura e annulla le fatture importate. Possibile solo finché nessuna risulta incassata o pagata.",
  company: "Azienda",
  goLiveDate: "Data di avvio",
  goLiveHelp:
    "Primo giorno di registrazione in questo sistema. Il bilancio di verifica riporta i saldi alla chiusura del giorno precedente.",
  trialBalance: "Bilancio di verifica",
  trialBalanceHelp:
    "Una riga per conto: accountCode, debit, credit. CSV separato da virgola, punto e virgola o tabulazione, oppure array JSON.",
  openItems: "Fatture attive e passive aperte",
  openItemsHelp:
    "Fatture di clienti e fornitori ancora aperte il giorno prima dell'avvio. Lascia vuoto il campo se non ce ne sono.",
  acceptDifference: "Accetta una differenza di quadratura",
  acceptDifferenceHelp:
    "Registra anche se il totale delle partite aperte non quadra con il saldo crediti o debiti.",
  differenceReason: "Motivo della differenza",
  confirmed: "Ho controllato l'anteprima",
  confirm: "Registra saldi di apertura",
  check: "Verifica",
  cancel: "Annulla",
  file: "Carica file",
  editor: {
    manual: "Inserisci i saldi",
    paste: "Incolla o carica un file",
    help: "Inserisci il saldo di ogni conto al giorno prima dell'avvio. Banca, crediti e altre attività vanno di solito in Dare. Finanziamenti, debiti e patrimonio netto vanno in Avere. Le due colonne devono avere lo stesso totale.",
    account: "Conto",
    chooseAccount: "Scegli un conto",
    noAccounts:
      "Non ci sono ancora conti su cui registrare movimenti. Imposta prima il piano dei conti.",
    addRow: "Aggiungi conto",
    remove: "Rimuovi riga",
    balanced: "Dare e Avere quadrano",
  },
  template: {
    title: "Formato del file",
    help: "Usa il punto o la virgola come separatore decimale, senza separatore delle migliaia. Scrivi le date nel formato YYYY-MM-DD e mantieni i nomi delle colonne in inglese.",
    trialBalance: "Scarica modello bilancio di verifica",
    openItems: "Scarica modello partite aperte",
  },
  preview: {
    label: "Esito della verifica",
    ready: "Pronto per la registrazione",
    notReady: "Correggere i problemi seguenti prima di registrare",
    alreadyApplied:
      "Questo stesso import è già registrato. Una nuova registrazione restituisce l'import esistente.",
    accounts: "Conti",
    items: "Partite aperte",
    totals: "Totali",
    debit: "Dare",
    credit: "Avere",
    difference: "Differenza",
    accountCode: "Conto",
    accountName: "Descrizione",
    type: "Tipo",
    partner: "Controparte",
    partnerMatched: "Associato a un contatto esistente",
    partnerNew: "Nessun contatto corrispondente: il nome resta sul documento",
    documentNumber: "Numero",
    issueDate: "Emessa il",
    dueDate: "Scadenza",
    openAmount: "Residuo",
    functionalAmount: "In valuta aziendale",
    exchangeRate: "Cambio",
    receivable: "Crediti verso clienti",
    payable: "Debiti verso fornitori",
    ledger: "Bilancio di verifica",
    itemsTotal: "Partite aperte",
    row: "Riga",
    importKey: "Chiave di import",
  },
  itemType: {
    INVOICE: "Fattura cliente",
    BILL: "Fattura fornitore",
  },
  receipt: {
    label: "Saldi di apertura registrati",
    help: "La scrittura di apertura è registrata. Le partite aperte si incassano, si pagano, si abbinano e si sollecitano come ogni altro documento.",
    entry: "Scrittura di apertura",
    invoices: "Fatture clienti",
    bills: "Fatture fornitori",
    alreadyApplied: "Già registrato: questo è l'import esistente.",
  },
  imports: {
    label: "Import",
    empty: "Nessun saldo di apertura registrato per questa azienda.",
    goLive: "Data di avvio",
    entry: "Scrittura di apertura",
    reversal: "Scrittura di storno",
    documents: "Documenti",
    debitTotal: "Totale dare",
    reason: "Differenza accettata",
  },
  status: {
    posted: "Registrato",
    reversed: "Stornato",
  },
  result: {
    label: "Storno",
    help: "La scrittura di apertura è stornata e i documenti importati sono annullati. Puoi ripetere l'importazione.",
    entry: "Scrittura di storno",
    voidedInvoices: "Fatture annullate",
    removedBills: "Fatture fornitori annullate",
  },
  importId: "Import",
  reverseConfirm: "Storna questo import",
  reverseWarning:
    "La scrittura di apertura verrà stornata e tutte le fatture importate saranno annullate.",
  issues: {
    amount:
      "Importo non valido: serve un numero non negativo con al massimo due decimali.",
    unknownAccount: "Questo codice conto non esiste nel piano dei conti.",
    notPostable:
      "Il conto è di raggruppamento o non è attivo. Scegli un conto su cui puoi registrare movimenti.",
    emptyTrialBalance:
      "Il bilancio di verifica deve contenere almeno due conti con saldo.",
    unbalanced: "Il totale dare non quadra con il totale avere.",
    itemType: "Il tipo deve essere INVOICE o BILL.",
    itemFields: "Nome della controparte e numero documento sono obbligatori.",
    itemDate:
      "La data di emissione deve essere valida e anteriore alla data di avvio. La scadenza deve essere valida o vuota.",
    itemCurrency: "Valuta non supportata.",
    itemRate:
      "Non c'è un tasso di cambio per questa valuta nel giorno precedente l'avvio. Aggiungi una colonna exchangeRate.",
    itemDuplicate: "Lo stesso documento compare due volte nel file.",
    itemAccount:
      "L'accountCode non è un conto crediti (fatture) o debiti verso fornitori (fatture passive) su cui registrare.",
    itemAccountRequired:
      "Il bilancio di verifica ripartisce crediti o debiti su più conti. Aggiungi una colonna accountCode e indica il conto di ogni partita.",
    itemExists: "Nell'azienda esiste già un documento con questo numero.",
    receivableMismatch:
      "Il totale delle fatture clienti aperte non quadra con il saldo crediti del bilancio di verifica.",
    payableMismatch:
      "Il totale delle fatture fornitori aperte non quadra con il saldo debiti del bilancio di verifica.",
    reasonRequired: "Indica perché accetti la differenza.",
    noReceivableAccount:
      "Il piano dei conti non ha un conto crediti verso clienti movimentabile.",
    noPayableAccount:
      "Il piano dei conti non ha un conto debiti verso fornitori movimentabile.",
    noOpenPeriod:
      "Nessun periodo contabile è aperto alla data di avvio. Apri prima il periodo corrispondente.",
    alreadyImported:
      "I saldi di apertura di questa azienda sono già registrati. Storna prima quell'importazione.",
  },
  errors: {
    validation: "Controlla i campi evidenziati.",
    format:
      "Impossibile leggere la tabella. Controlla la riga d'intestazione e i separatori.",
    forbidden:
      "Solo titolari, amministratori e contabili dell'azienda possono registrare i saldi di apertura.",
    notFound: "Questo import di saldi di apertura non esiste.",
    conflict:
      "I saldi di apertura sono cambiati nel frattempo. Controllali di nuovo.",
    server: "Impossibile elaborare i saldi di apertura. Riprova.",
    confirm: "Conferma di aver controllato l'anteprima.",
    notReady:
      "L'importazione contiene ancora errori. Correggili e ripeti la verifica.",
    posting:
      "Impossibile registrare la scrittura. Controlla i conti e il periodo contabile.",
    alreadyReversed: "Questo import è già stornato.",
    hasPayments:
      "Almeno un documento importato ha un pagamento o una nota di credito. Storna prima il pagamento o la nota di credito.",
    unsaved: "Ci sono modifiche non salvate.",
  },
};
