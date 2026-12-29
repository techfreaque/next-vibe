import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  search: "Cerca per fornitore, e-mail, numero o importo",
  page: "Pagina",
  noMatches: "Nessun documento corrisponde alla ricerca.",
  taxPending:
    "L'imposta del fornitore è sconosciuta. Conferma l'importo documentato prima di ricevere o registrare questa fattura.",
  confirmTax: "Conferma imposta fornitore",
  confirmTaxHint:
    "Inserisci zero solo se il documento del fornitore conferma imposta pari a zero.",
  title: "Fatture fornitori via email",
  description:
    "Rivedi fatture e ricevute e apri le fatture fornitore collegate.",
  tag: "Fatture via email",
  company: "Azienda",
  selectCompany: "Seleziona un'azienda",
  empty: "Non ci sono ricevute da rivedere.",
  vendor: "Fornitore",
  reference: "Numero documento",
  date: "Data documento",
  currency: "Valuta",
  gross: "Importo lordo",
  tax: "Imposta",
  ready: "Pronta da registrare",
  review: "Da verificare",
  posted: "Fattura collegata",
  missingFields: "Impossibile identificare tutti i campi obbligatori",
  conflictingDocuments:
    "I dati del documento sono in conflitto con un altro documento o fattura.",
  unsupportedContent: "L'allegato non è supportato o è incompleto",
  aiReviewRequested: "Revisione assistita richiesta",
  evidence: "Visualizza prova",
  file: "File",
  approve: "Salva bozza fattura",
  approveTitle: "Verifica ricevuta",
  manual:
    "Inserisci numero documento del fornitore, data, valuta e totali dall'allegato.",
  openBill: "Apri fattura",
  createBill: "Registra fattura",
  back: "Indietro",
  syncTitle: "Leggi casella fornitori",
  syncDescription:
    "Scansiona la cartella configurata e crea bozze di fatture da documenti affidabili e completi.",
  previewScan: "Anteprima casella",
  applyScan: "Scansiona e salva bozze",
  newDraftCount: "Nuove bozze candidate",
  existingCount: "Già collegate o registrate",
  dryRun: "Solo anteprima",
  limit: "Messaggi massimi",
  scanned: "Scansionati",
  readyCount: "Bozze candidate",
  linkedCount: "Fatture collegate",
  reviewCount: "Da verificare",
  persisted: "Salvati",
  skipped: "Saltati",
  flagged: "Segnalati",
  attachmentDescription:
    "Scarica la fattura o ricevuta originale del fornitore allegata a un'email verificata.",
  attachmentTitle: "Scarica prova",
  download: "Scarica",
  errors: {
    disabled: "La casella delle fatture è disattivata per questa sessione.",
    configuration: "Controlla la casella e le associazioni dei fornitori.",
    read: "Impossibile completare la richiesta alla casella.",
    forbidden: "Non hai accesso ai documenti di questa azienda.",
    fields: "Inserisci i campi mancanti del documento.",
    conflict:
      "La ricevuta è stata modificata o è in conflitto con una fattura fornitore.",
    conflictReasons: {
      billDeleted: "La fattura creata da questa ricevuta è stata eliminata.",
      taxMismatch:
        "L'imposta confermata differisce da quella della fattura contabilizzata.",
      noBillYet:
        "Questa ricevuta non ha ancora una fattura. Approvala prima, poi conferma l'imposta.",
      needsReview:
        "Questa ricevuta richiede una verifica prima di diventare una fattura.",
    },
  },
  success: {
    title: "Richiesta alla casella completata",
    description: "Il risultato è pronto per la verifica.",
  },
  billDescription: "Fattura fornitore ricevuta via email",
  fileIndex: "Numero file",
  reasonsTitle: "Perché l'acquisizione email non è partita",
  noticesTitle: "Da controllare",
  blocked: "L'acquisizione email è bloccata. {{reasons}}",
  reasons: {
    notProduction:
      "L'acquisizione email legge la casella solo sul server di produzione.",
    intakeDisabled:
      "L'acquisizione delle fatture via email è disattivata su questo server (THEA_MAIL_BILLS_ENABLED).",
    mailboxMissing:
      "Mancano le credenziali della casella (THEA_MAIL_ADDRESS, THEA_MAIL_HOST, THEA_MAIL_PASSWORD).",
    actorMissing:
      "Nessun utente configurato per eseguire l'acquisizione email (THEA_MAIL_BILLS_ACTOR).",
    actorMismatch:
      "L'acquisizione email viene eseguita con un utente configurato specifico, che non sei tu.",
    noBindings:
      "Nessun fornitore ha ancora un mittente email. Aggiungilo nella scheda del fornitore.",
    noCostBindings:
      "Nessun fornitore ha un mittente email con tipo documento di costo.",
    noAutoDraft:
      "Le esecuzioni pianificate leggono solo mittenti impostati per creare bozze automatiche, ma non ce n'è nessuno.",
    invalidBindings:
      "Alcuni mittenti email sono stati saltati: fornitore inattivo, conto non utilizzabile o impostazioni di bozza automatica incomplete.",
    loginFailed: "Impossibile accedere alla casella di posta.",
    folderMissing:
      "La cartella delle fatture non è stata trovata nella casella (THEA_MAIL_BILLS_FOLDER).",
    searchFailed: "Ricerca nella casella non riuscita.",
    readFailed: "La lettura della casella si è interrotta con un errore.",
    previewOnly:
      "Le esecuzioni pianificate eseguono solo l'anteprima finché non viene attivato il salvataggio automatico (THEA_MAIL_BILLS_UNATTENDED_APPLY).",
  },
};
