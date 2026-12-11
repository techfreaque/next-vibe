import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  taxPending:
    "L’imposta del fornitore è da confermare. Verifica l’importo sul documento prima di registrare la ricezione o contabilizzare la fattura.",
  confirmTax: "Conferma l’imposta del fornitore",
  confirmTaxHint:
    "Inserisci zero solo se il documento del fornitore conferma che non è stata applicata alcuna imposta.",
  title: "Fatture fornitori ricevute via e-mail",
  description:
    "Controlla fatture e ricevute e apri le fatture fornitori collegate.",
  tag: "Fatture via e-mail",
  company: "Azienda",
  selectCompany: "Scegli un’azienda",
  empty: "Nessun documento da controllare.",
  vendor: "Fornitore",
  reference: "Numero documento",
  date: "Data documento",
  currency: "Valuta",
  gross: "Importo lordo",
  tax: "Importo dell’imposta",
  ready: "Pronta da registrare",
  review: "Da verificare",
  posted: "Fattura collegata",
  missingFields: "Mancano alcuni dati obbligatori",
  conflictingDocuments:
    "I dati non corrispondono a quelli di un altro documento o di una fattura.",
  unsupportedContent: "Allegato incompleto o non supportato",
  aiReviewRequested: "Verifica assistita richiesta",
  evidence: "Vedi il documento",
  file: "File",
  approve: "Salva la bozza della fattura",
  approveTitle: "Controlla il documento",
  manual: "Inserisci numero, data, valuta e importi riportati nell’allegato.",
  openBill: "Apri fattura",
  createBill: "Registra fattura",
  back: "Indietro",
  syncTitle: "Leggi la casella fatture fornitori",
  syncDescription:
    "Controlla la cartella configurata e crea bozze dai documenti completi e attendibili.",
  previewScan: "Vedi anteprima della scansione",
  applyScan: "Scansiona e salva le bozze",
  newDraftCount: "Nuove bozze possibili",
  existingCount: "Già associati o registrati",
  dryRun: "Solo anteprima",
  limit: "Numero massimo di messaggi",
  scanned: "Scansionati",
  readyCount: "Bozze possibili",
  linkedCount: "Fatture collegate",
  reviewCount: "Da verificare",
  persisted: "Salvate",
  skipped: "Ignorate",
  flagged: "Contrassegnate",
  attachmentDescription:
    "Scarica la fattura del fornitore o la ricevuta originale allegata a un’e-mail verificata.",
  attachmentTitle: "Scarica il documento",
  download: "Scarica",
  errors: {
    disabled: "La casella delle fatture è disattivata per questa sessione.",
    configuration: "Controlla la casella e le associazioni dei fornitori.",
    read: "La richiesta alla casella non è stata completata.",
    forbidden: "Non hai accesso ai documenti di questa azienda.",
    fields: "Inserisci i dati mancanti.",
    conflict:
      "Il documento è cambiato o è in conflitto con una fattura fornitore.",
    conflictReasons: {
      billDeleted: "La fattura creata da questa ricevuta è stata eliminata.",
      taxMismatch:
        "L'imposta confermata non coincide con quella della fattura registrata.",
      noBillYet:
        "Questa ricevuta non ha ancora una fattura. Approvala prima, poi conferma l'imposta.",
      needsReview:
        "Questa ricevuta va verificata prima di diventare una fattura.",
    },
  },
  success: {
    title: "Richiesta alla casella completata",
    description: "Il risultato è pronto per la verifica.",
  },
  billDescription: "Fattura fornitore ricevuta via e-mail",
  fileIndex: "Numero del file",
  reasonsTitle: "Perché la lettura della posta non è partita",
  noticesTitle: "Da controllare",
  blocked: "La lettura delle fatture via e-mail è bloccata. {{reasons}}",
  reasons: {
    notProduction: "La casella viene letta solo sul server di produzione.",
    intakeDisabled:
      "La lettura delle fatture via e-mail è disattivata su questo server (THEA_MAIL_BILLS_ENABLED).",
    mailboxMissing:
      "Mancano le credenziali della casella (THEA_MAIL_ADDRESS, THEA_MAIL_HOST, THEA_MAIL_PASSWORD).",
    actorMissing:
      "Nessun utente è indicato per la lettura della posta (THEA_MAIL_BILLS_ACTOR).",
    actorMismatch: "La lettura gira con un utente preciso, e non sei tu.",
    noBindings:
      "Nessun fornitore ha ancora un mittente e-mail. Aggiungilo nella scheda del fornitore.",
    noCostBindings:
      "Nessun fornitore di servizi ha un mittente con tipo di documento di costo.",
    noAutoDraft:
      "Le esecuzioni pianificate leggono solo i mittenti con bozze automatiche. Nessuno è impostato così.",
    invalidBindings:
      "Alcuni mittenti sono stati saltati: fornitore inattivo, conto non adatto o impostazioni delle bozze automatiche incomplete.",
    loginFailed: "Accesso alla casella non riuscito.",
    folderMissing:
      "La cartella delle fatture non esiste nella casella (THEA_MAIL_BILLS_FOLDER).",
    searchFailed: "La ricerca nella casella non è riuscita.",
    readFailed: "La lettura della casella si è interrotta per un errore.",
    previewOnly:
      "Le esecuzioni pianificate mostrano solo un'anteprima finché il salvataggio automatico è spento (THEA_MAIL_BILLS_UNATTENDED_APPLY).",
  },
};
