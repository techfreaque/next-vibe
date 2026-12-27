import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  possibleDuplicateBookings:
    "I movimenti potrebbero sovrapporsi a un’importazione precedente. Controlla il conto bancario contabile prima di riprovare. Nessun movimento è stato salvato.",
  privacyBeforeImport:
    "Imposta le regole di riservatezza prima di visualizzare in anteprima o importare i movimenti.",
  previewResult: "Esito dell’anteprima",
  importResult: "Esito dell’importazione",
  bookingDay: "Data di contabilizzazione {{date}}",
  bookingWindow: "Periodo contabile dal {{from}} al {{to}}",
  providerBookings: "Movimenti del fornitore controllati",
  eligibleBookings: "Movimenti aziendali ammessi",
  savedBookings: "Registrati",
  previewPrivacyResult:
    "I movimenti scartati non rispettavano le regole di riservatezza. Il confronto con le fatture avviene al salvataggio. Le corrispondenze ambigue restano aperte.",
  importPrivacyResult:
    "I movimenti scartati non rispettavano le regole di riservatezza. Le corrispondenze ambigue con le fatture restano aperte.",
  setup: "Configura il conto bancario",
  setupHint:
    "Salvi il conto contabile e la data iniziale, poi configuri la privacy. La configurazione non legge operazioni.",
  privacyAction: "Configura la privacy",
  privacyRequired:
    "Salvi le impostazioni sulla privacy prima di leggere le operazioni bancarie.",
  setupSaved:
    "Configurazione salvata. Ora puoi impostare le regole per i fornitori.",
  supplierTotals: "Totali dei fornitori identificati nel periodo",
  errors: {
    validation: {
      title: "Controlla i dati",
      description:
        "Scegli un’azienda e un conto bancario attivo e registrabile nella sua valuta.",
    },
    network: {
      title: "Errore di rete",
      description: "Controlla la connessione e riprova.",
    },
    unauthorized: {
      title: "Accedi",
      description: "Accedi per usare la riconciliazione bancaria.",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Il tuo ruolo aziendale non consente questa operazione.",
    },
    notFound: {
      title: "Conto o riga bancaria non disponibile",
      description: "Controlla l’azienda e il conto selezionati.",
    },
    server: {
      title: "Operazione bancaria non riuscita",
      description:
        "Riprova. Se l’operazione fallisce, i dati restano invariati.",
    },
    unknown: {
      title: "Errore bancario imprevisto",
      description: "Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Le modifiche sono ancora nel modulo.",
    },
    conflict: {
      title: "Conflitto nella riconciliazione",
      description:
        "Aggiorna l’estratto conto e controlla la scrittura selezionata.",
    },
  },
  maintenance: "Manutenzione collegamenti bancari",
  maintenanceHint:
    "Elimina i dati privati scaduti, ricorda ai titolari di rinnovare il consenso e aggiorna i collegamenti attivati.",
  completed: "Collegamenti aggiornati",
  failedFeeds: "Collegamenti da verificare",
  notified: "Promemoria inviati",
  syncEnabled: "Sincronizzazione bancaria giornaliera attiva",
  matchedOnly: "Mantieni solo i movimenti che soddisfano le regole fornitori",
  discardedCount: "Scartati",
  autoMatched: "Abbinati a fatture",
  discardHint:
    "Se attivo, i movimenti senza regola aziendale vengono scartati senza traccia. Lo lasci disattivato: restano 30 giorni nella casella da verificare.",
  company: "Azienda",
  account: "Conto bancario in contabilità",
  start: "Primo giorno contabile",
  daily: "Sincronizza ogni giorno",
  connect: "Collega banca",
  review: "Verifica movimenti",
  held: "In attesa di verifica",
  privateCount: "Privati",
  connected:
    "Il primo import parte adesso. Recupera fino a un anno di movimenti contabilizzati finché la banca li rende ancora disponibili.",
  failed: "Collegamento non riuscito. Provi a collegare di nuovo la banca.",
  consentFailure: {
    attemptUnavailable:
      "Questo link di accesso alla banca è scaduto o è già stato usato. Scelga Collega banca per ricominciare.",
    denied:
      "L'accesso alla banca è stato annullato o rifiutato. Scelga Collega banca per riprovare.",
    noLinkedAccounts:
      "L'accesso alla banca è riuscito, ma non è arrivato alcun conto. Se la banca mostra un elenco di conti, ne selezioni almeno uno. Se non lo mostra, un amministratore deve prima collegare questa banca all'applicazione Enable Banking (Control Panel, Link accounts). Poi colleghi di nuovo.",
    forbidden:
      "Solo un amministratore dell'azienda può collegare una banca. Lo chieda a un amministratore.",
    ledgerAccountUnavailable:
      "Il conto bancario scelto in contabilità è inattivo o non accetta più registrazioni. Scelga un conto attivo e colleghi di nuovo.",
    bankMismatch:
      "La banca ha confermato una banca o un tipo di conto diverso da quello scelto. Scelga esattamente quella banca e Privato o Aziendale, poi colleghi di nuovo.",
    consentExpired:
      "L'accesso concesso dalla banca è già scaduto. Colleghi di nuovo per ottenere un nuovo consenso.",
    providerUnavailable:
      "La banca o Enable Banking non ha risposto. Attenda qualche minuto e colleghi di nuovo.",
    providerRejected:
      "Enable Banking ha respinto la risposta della banca. Colleghi di nuovo. Se fallisce due volte, scriva al supporto indicando l'ora del tentativo.",
    applicationAccessDenied:
      "Enable Banking nega l'accesso a questa applicazione. Controlli lo stato dell'applicazione e colleghi di nuovo.",
    invalidSession:
      "La banca ha inviato dati del conto che non riusciamo a leggere. Abbiamo registrato la causa. Scriva al supporto indicando l'ora del tentativo.",
    unexpected:
      "Non è stato possibile salvare il collegamento. Abbiamo registrato la causa. Riprovi tra qualche minuto.",
  },
  check: "Prova il servizio di collegamento bancario",
  active: "L’applicazione è attiva per la consultazione dei conti.",
  inactive:
    "L’accesso dell’applicazione alle informazioni sui conti è inattivo.",
  appUnavailable: "Stato dell’applicazione non disponibile.",
  linking:
    "Colleghi una banca per importare i movimenti contabilizzati. Quelli aziendali vanno in contabilità, quelli sconosciuti attendono la sua verifica.",
  pick: "Selezioni un conto per visualizzare un’anteprima dei movimenti contabilizzati.",
  finishPeriod: "Chiudi il periodo",
  apply: "Esegui importazione",
  previewAction: "Anteprima importazione",
  dailyHint:
    "Scegli la data iniziale e controlla i fornitori riconosciuti prima di importare.",
  importFile: "Importa invece un file",
  title: "Conti bancari collegati",
  description: "La banca invia qui i nuovi movimenti da sola.",
  select: "Selezioni un collegamento bancario",
  preview: "Solo anteprima",
  sync: "Sincronizza movimenti bancari",
  connection: "Collegamento bancario",
  consentUntil: "Consenso valido fino al",
  period: "Periodo contabile",
  imported: "Importati",
  skipped: "Già importati",
  unavailable:
    "Collegamento non disponibile. Verifichi la connessione e i permessi sul conto.",
  consent:
    "Il consenso è scaduto. Lo rinnovi presso la banca prima della sincronizzazione.",
  rateLimit: "La banca è occupata. Riprovi più tardi.",
  invalidResponse:
    "La banca ha restituito un estratto incompleto. La data di avanzamento è stata conservata.",
  windowTooLarge:
    "Troppi movimenti nel periodo. Importi un estratto più breve.",
  empty: "Nessun conto bancario collegato",
  noBookings: "Nessun movimento nel periodo.",
  newBookings: "Nuovi movimenti",
  through: "Ultimo giorno importato",
  viewTransactions: "Vedi le operazioni importate",
  connectedTitle: "Banca collegata",
  failedTitle: "Banca non collegata",
  connectAgain: "Collega di nuovo",
  bookedInto: "Registra su {{account}}",
  notInBooks: "Non ancora in contabilità",
  mapHint:
    "Scelga il conto bancario contabile su cui registrare questo conto. L'import parte subito dopo.",
  mapAction: "Registra su questo conto",
  importFirst: "Importa lo storico",
  importNew: "Importa i nuovi movimenti",
  importRunning: "Importazione dei movimenti contabilizzati dal {{date}}…",
  importRunningNew: "Importazione dei nuovi movimenti…",
  importRunningHint:
    "Ci vuole al massimo un minuto. Può restare su questa pagina.",
  importFailed: "Import interrotto",
  nextReview:
    "Prossimo passo: indichi come aziendali o privati i movimenti che le regole non hanno riconosciuto ({{count}}).",
  nextMatch:
    "Prossimo passo: abbini i movimenti aperti a fatture e ricevute ({{count}}).",
  nextDone:
    "Tutti i movimenti importati sono abbinati. I nuovi arrivano con il prossimo import.",
  reviewAction: "Verifica ora ({{count}})",
  matchAction: "Abbina i movimenti ({{count}})",
  balances: {
    title: "Verifica del saldo bancario",
    titleShort: "Verifica saldo",
    description:
      "Confronta ogni giorno il saldo comunicato dalla banca con la sua contabilità. I pagamenti privati contano solo come totale giornaliero.",
    from: "Dal",
    to: "Al",
    feeds: "Conti bancari",
    rangeInvalid:
      "Scelga una data di inizio precedente a quella di fine, al massimo 400 giorni di distanza.",
    booksInto: "Registra su {{account}}",
    latest: "Saldo bancario {{amount}} al {{date}}",
    types: {
      CLBD: "Saldo di fine giornata",
      ITBD: "Registrato finora in quel giorno",
      XPCD: "Include pagamenti ancora in sospeso",
    },
    noBalance:
      "Nessun saldo salvato finora. La prossima sincronizzazione con la banca lo legge.",
    needTwo:
      "La verifica parte quando ci sono saldi di due giorni diversi. La sincronizzazione giornaliera ne aggiunge uno al giorno.",
    mismatchSummary:
      "Giorni con differenza: {{count}}. In quel giorno manca una registrazione o una è sbagliata.",
    allMatch: "Ogni giorno torna. Banca e contabilità coincidono.",
    table: "Verifica giornaliera del saldo di {{name}}",
    columns: {
      day: "Giorno",
      balance: "Saldo bancario",
      bankChange: "Variazione banca",
      ledgerChange: "Registrato",
      privateSum: "Privato",
      notBooked: "Non ancora registrato",
      difference: "Esito",
    },
    total: "Dal {{from}} al {{to}}",
    compact: "Banca {{bank}} · registrato {{booked}} · privato {{private}}",
    matches: "Torna",
    off: "Differenza di {{amount}}",
    formula:
      "Variazione banca = registrato + privato + non ancora registrato. Non ancora registrato comprende i movimenti senza registrazione e i pagamenti in attesa della sua decisione.",
    noFeeds: "Nessun collegamento bancario",
    noFeedsHint:
      "Colleghi una banca in Conti bancari. La verifica parte con la prima sincronizzazione.",
    openCheck: "Verifica i saldi",
  },
};
