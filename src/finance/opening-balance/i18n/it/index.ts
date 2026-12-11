import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Saldi di apertura",
  title: "Saldi di apertura",
  description:
    "Riporti saldi e fatture aperte dal gestionale precedente. Una sola scrittura di apertura alla data di avvio, partite aperte pronte per l'incasso o il pagamento.",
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
    "Fatture clienti e fornitori non saldate al giorno precedente l'avvio. Lasci vuoto se non ce ne sono.",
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
    help: "Inserisca il saldo di ogni conto al giorno prima dell'avvio. Banca, crediti e altre attività vanno di solito in Dare; finanziamenti, debiti e patrimonio netto in Avere. Le due colonne devono dare lo stesso totale.",
    account: "Conto",
    chooseAccount: "Scelga un conto",
    noAccounts:
      "Non ci sono ancora conti movimentabili. Imposti prima il piano dei conti.",
    addRow: "Aggiungi conto",
    remove: "Rimuovi riga",
    balanced: "Dare e Avere quadrano",
  },
  template: {
    title: "Formato del file",
    help: "Separatore decimale . o , senza separatore delle migliaia. Date nel formato YYYY-MM-DD. Mantenga i nomi delle colonne in inglese.",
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
    help: "La scrittura di apertura è stornata e i documenti importati sono annullati. Può ripetere l'import.",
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
      "Conto di raggruppamento o non attivo. Registri su un conto movimentabile.",
    emptyTrialBalance:
      "Il bilancio di verifica deve contenere almeno due conti con saldo.",
    unbalanced: "Il totale dare non quadra con il totale avere.",
    itemType: "Il tipo deve essere INVOICE o BILL.",
    itemFields: "Nome della controparte e numero documento sono obbligatori.",
    itemDate:
      "La data di emissione deve essere valida e anteriore alla data di avvio. La scadenza deve essere valida o vuota.",
    itemCurrency: "Valuta non supportata.",
    itemRate:
      "Nessun cambio disponibile per questa valuta al giorno precedente l'avvio. Aggiunga una colonna exchangeRate.",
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
    reasonRequired: "Indichi il motivo della differenza accettata.",
    noReceivableAccount:
      "Il piano dei conti non ha un conto crediti verso clienti movimentabile.",
    noPayableAccount:
      "Il piano dei conti non ha un conto debiti verso fornitori movimentabile.",
    noOpenPeriod:
      "Nessun periodo contabile aperto alla data di avvio. Ne apra prima uno.",
    alreadyImported:
      "I saldi di apertura di questa azienda sono già registrati. Storni prima quell'import.",
  },
  errors: {
    validation: "Controlli i campi evidenziati.",
    format:
      "Impossibile leggere la tabella. Controlli la riga di intestazione e i separatori.",
    forbidden:
      "Solo titolari, amministratori e contabili dell'azienda possono registrare i saldi di apertura.",
    notFound: "Questo import di saldi di apertura non esiste.",
    conflict:
      "I saldi di apertura sono stati modificati nel frattempo. Ripeta la verifica.",
    server: "Impossibile elaborare i saldi di apertura. Riprovi.",
    confirm: "Confermi di aver controllato l'anteprima.",
    notReady:
      "L'import presenta ancora problemi. Ripeta la verifica e li corregga.",
    posting:
      "Impossibile registrare la scrittura. Controlli i conti e il periodo contabile.",
    alreadyReversed: "Questo import è già stornato.",
    hasPayments:
      "Almeno un documento importato ha un pagamento o una nota di credito. Li storni prima.",
    unsaved: "Ci sono modifiche non salvate.",
  },
};
