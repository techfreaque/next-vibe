import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Passa tutto al commercialista",
  titleShort: "Commercialista",
  description:
    "Un solo file con registrazioni, clienti, fornitori e documenti nel formato DATEV.",
  company: "Azienda",
  from: "Dal",
  to: "Al",
  unsupported:
    "DATEV lavora con i piani dei conti tedeschi SKR03 e SKR04. Questa azienda ne usa un altro: consegna l'esportazione del giornale.",
  openJournalExport: "Apri l'esportazione del giornale",
  back: "Indietro",
  tag: "DATEV",
  numbersTitle: "I numeri del tuo commercialista",
  numbersHint:
    "Chiedi entrambi i numeri al tuo commercialista. Li inserisci una volta sola.",
  consultantNumber: "Numero dello studio (Beraternummer)",
  clientNumber: "Numero cliente (Mandantennummer)",
  accountLength: "Cifre per conto",
  accountLengthHint:
    "Di solito 4. Scegli di più solo se lo dice il tuo commercialista.",
  save: "Salva",
  saved: "Salvato",
  accountsTitle: "Conti che il commercialista non conosce",
  accountsHint:
    "La tua contabilità ha alcuni conti propri. Indica una volta a quale conto DATEV va ciascuno. Se hai dubbi, chiedi al commercialista.",
  datevAccount: "Conto DATEV",
  missingTitle: "Prima di inviare",
  complete: "Non manca nulla.",
  show: "Mostra",
  missingNumbers: "Mancano i due numeri del tuo commercialista.",
  missingAccounts: "Conti senza conto DATEV: {{count}}",
  missingEuro:
    "Registrazioni senza importo in euro: {{count}}. Aggiungi prima il cambio.",
  missingEntries: "In questo periodo non ci sono registrazioni confermate.",
  missingTooMany:
    "Sono troppe registrazioni per un solo file. Scegli un periodo più breve.",
  draftEntries: "Registrazioni ancora in bozza: {{count}}. Non sono nel file.",
  openBills: "Fatture fornitori non approvate: {{count}}. Non sono nel file.",
  draftInvoices: "Fatture ancora in bozza: {{count}}. Non sono nel file.",
  billsWithoutFile:
    "Fatture fornitori senza documento: {{count}}. Il commercialista le chiederà.",
  withoutPartner:
    "Registrazioni senza cliente o fornitore: {{count}}. Vanno sul conto collettivo «Diverse».",
  separateTax:
    "Registrazioni in cui l'IVA non corrisponde agli importi: {{count}}. Passano riga per riga. Avvisa il commercialista.",
  rounding:
    "DATEV calcola l'IVA da sé. Con gli arrotondamenti la differenza può arrivare a {{amount}} in totale.",
  postedSince:
    "Registrazioni aggiunte dall'ultima consegna di questo periodo: {{count}}",
  contentsTitle: "Nel file",
  bookings: "Registrazioni",
  partners: "Clienti e fornitori",
  documents: "Documenti",
  contentsHint:
    "Lo ZIP contiene tre file DATEV (registrazioni, clienti e fornitori, nomi dei conti) e un secondo ZIP con i documenti per DATEV Belege online.",
  prepare: "Crea il file",
  preparing: "Creazione del file",
  download: "Salva il file",
  ready: "Il file è pronto. Salvalo e mandalo al commercialista.",
  blocked: "Completa prima quello che manca qui sopra.",
  historyTitle: "Consegnato finora",
  exportTitle: "Crea i file DATEV",
  exportDescription: "Crea i file DATEV di un periodo e registra la consegna.",
  settingsTitle: "Salva i numeri del commercialista",
  settingsDescription:
    "Salva i numeri del commercialista e il conto DATEV di ogni conto proprio dell'azienda.",
  filename: "Nome del file",
  contents: "File",
  invalidRange:
    "Il periodo deve stare in un solo esercizio e finire dopo l'inizio.",
  wrongAccount: "{{account}} non è un conto DATEV. Inserisci quattro cifre.",
  numbersFull:
    "Non ci sono più numeri di conto liberi per clienti o fornitori.",
  documentFailed:
    "Il documento di {{number}} non è leggibile, quindi non è stato creato nulla. Aprilo e controllalo.",
  tooLarge:
    "I documenti di questo periodo superano i 60 MB. Scegli un periodo più breve.",
  errorInvalid: "Controlla i dati inseriti.",
  errorForbidden: "In questa azienda ti servono i diritti di contabile.",
  errorNotFound: "Azienda non trovata.",
  errorServer: "Non ha funzionato. Riprova.",
  errorUnsaved: "Le modifiche non sono ancora salvate.",
  importTitle: "Registra i movimenti del commercialista",
  importDescription:
    "Legge un file DATEV di registrazioni (EXTF) del tuo commercialista, mostra ogni movimento e li registra dopo la tua conferma.",
  importSection: "Registrazioni dal commercialista",
  importSectionHint:
    "Hai ricevuto un file DATEV con scritture di chiusura o paghe? Controllalo qui e registralo.",
  importFile: "File DATEV",
  importFileHint:
    "Il file di registrazioni del commercialista in base64. Il nome di solito inizia con EXTF_Buchungsstapel.",
  importChoose: "Scegli il file",
  importOther: "Scegli un altro file",
  importDrop: "Di solito si chiama EXTF_Buchungsstapel….csv",
  importEnter: "Registra i movimenti",
  importEntering: "Registrazione in corso",
  importEntered: "Registrato",
  importKnown: "Già nei tuoi libri: {{count}}. Vengono saltati.",
  importNewAccounts: "Questi conti si aggiungono al piano dei conti:",
  importDone: "I movimenti sono nei tuoi libri: {{count}}",
  importShow: "Mostra le registrazioni",
  importCheck: "Controllo del file",
  importRows: "Movimenti nel file",
  importMore: "Vedi i primi {{count}}.",
  importTaxNote:
    "L'imposta di questi movimenti non entra nella tua dichiarazione IVA. Chiarisci con il commercialista chi la dichiara.",
  importOpenItems:
    "I pagamenti del file non saldano le fatture aperte. Abbinali in banca.",
  importDay: "Data",
  importText: "Testo",
  importDebit: "Dare",
  importCredit: "Avere",
  importAmount: "Importo",
  importTax: "IVA",
  importNotDatev:
    "Questo non è un file DATEV. Chiedi al commercialista le registrazioni in formato DATEV.",
  importOtherKind:
    "Questo file DATEV contiene {{kind}}, non registrazioni. Chiedi il file delle registrazioni.",
  importTooMany:
    "Un file può contenere al massimo {{max}} movimenti. Chiedi periodi più brevi.",
  importBlocked:
    "Questi movimenti non si possono ancora registrare. Controlla il file per vedere perché.",
  importTooLarge: "Il file supera i 4 MB.",
  issueClient:
    "Il file è di un altro cliente ({{values}}). Controlla che sia il tuo.",
  issueChart:
    "Il file usa {{values}}, i tuoi libri l’altro piano dei conti. Chiedi un file nel tuo.",
  issueImported: "Hai già registrato questo file.",
  issueUnreadable: "Righe senza importo, conto o data validi: {{values}}",
  issueEuro: "Righe in altra valuta senza importo in euro: {{values}}",
  issueAccounts:
    "Questi conti mancano nei tuoi libri: {{values}}. Aggiungili al piano dei conti e scegli di nuovo il file.",
  issueKeys:
    "Codici IVA che non sappiamo registrare, riga (codice): {{values}}. Chiedi queste righe con conti IVA separati.",
  issuePeriod: "Nessun periodo aperto per questi giorni: {{values}}",
};
