import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "contabilità",
  title: "Verifica fiscale",
  titleShort: "Verifica fiscale",
  description:
    "Tutto ciò che l'ufficio delle imposte chiede per controllare un esercizio: i dati per il suo programma, una bozza della documentazione delle procedure e cosa chiarire prima.",
  company: "Azienda",
  year: "Inizio dell'esercizio",
  from: "Dal",
  to: "Al",
  checksTitle: "Da chiarire prima della verifica",
  checksHint:
    "Questi punti escono in ogni verifica. 0 vuol dire: controllato e a posto.",
  notesTitle: "Buono a sapersi",
  none: "Nessun risultato",
  show: "Mostra",
  back: "Indietro",
  invoiceGaps: "Numeri di fattura mancanti",
  invoiceGapsHint: "Scopri cosa è successo a ogni numero e annotalo.",
  invoiceRepeats: "Numeri di fattura doppi",
  invoiceRepeatsHint:
    "Ogni numero può esistere una volta sola. Annulla una delle due fatture.",
  entryGaps: "Numeri di registrazione mancanti",
  entryGapsHint:
    "Annota perché a quel numero non corrisponde una registrazione.",
  unbalanced: "Registrazioni che non quadrano",
  unbalancedHint:
    "Dare e avere sono diversi. Storna la registrazione e falla di nuovo.",
  billsWithoutOriginal: "Fatture d'acquisto registrate senza file",
  billsWithoutOriginalHint: "Carica la fattura ricevuta nel documento.",
  drafts: "Registrazioni non ancora confermate",
  draftsHint: "Confermale o eliminale. Nei dati per la verifica non ci sono.",
  openPeriods: "Mesi ancora aperti",
  openPeriodsHint: "Chiudili, così nessuno ci registra qualcosa per sbaglio.",
  lateEntries: "Registrate in ritardo",
  lateEntriesHint:
    "Confermate dopo la fine del mese successivo. Chi controlla può chiedere il motivo.",
  corrections: "Registrazioni stornate",
  correctionsHint: "Entrambe restano nei libri e rimandano l'una all'altra.",
  reopened: "Mesi chiusi e riaperti",
  reopenedHint: "I dati dicono chi l'ha fatto, quando e perché.",
  tillSales: "Registrazioni dalla cassa",
  tillSalesHint:
    "Questa cassa non ha un dispositivo di sicurezza certificato (TSE) né l'esportazione DSFinV-K. Servono anche i dati della tua cassa certificata.",
  dataTitle: "Dati per la verifica",
  dataHint:
    "Uno ZIP con conti, registrazioni, fatture, acquisti, periodi e libro cassa dell'esercizio. Il file index.xml descrive ogni file per il programma dell'ufficio. Lo consegni tu.",
  dataButton: "Scarica i dati",
  documentationTitle: "Documentazione delle procedure",
  documentationHint:
    "Una bozza in tedesco con le impostazioni della tua azienda. Le parti in giallo le completi tu. Falla leggere al tuo commercialista.",
  documentationButton: "Scarica la bozza",
  preparing: "Preparazione …",
  ready: "Il file è nei tuoi download.",
  download: "Scarica di nuovo",
  filename: "File",
  part: "Cosa creare",
  exportTitle: "Crea i file per una verifica fiscale",
  exportDescription:
    "Crea i dati di un esercizio per una verifica fiscale tedesca, oppure la bozza della documentazione delle procedure.",
  unsupported:
    "Gli uffici di questo paese non usano il formato tedesco. Consegna invece il giornale come file.",
  openJournalExport: "Apri l'esportazione del giornale",
  tooMany:
    "Questo esercizio ha troppe registrazioni per un solo file. Scrivi all'assistenza, lo esportiamo in più parti.",
  errorInvalid: "Controlla i dati inseriti.",
  errorForbidden: "In questa azienda ti serve il ruolo di contabile.",
  errorNotFound: "Questa azienda non esiste.",
  errorServer: "Non ha funzionato. Riprova.",
  errorUnsaved: "Hai modifiche non salvate.",
};
