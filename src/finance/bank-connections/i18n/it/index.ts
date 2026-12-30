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
    "Salva il conto contabile e la data di inizio, poi imposta le regole sulla privacy. Durante la configurazione non vengono letti i movimenti.",
  privacyAction: "Configura la privacy",
  privacyRequired:
    "Salva le impostazioni sulla privacy prima di leggere i movimenti bancari.",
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
    "Se attivi questa opzione, i movimenti senza una regola aziendale vengono scartati. Se la lasci disattivata, restano 30 giorni in attesa di verifica.",
  company: "Azienda",
  account: "Conto bancario in contabilità",
  start: "Primo giorno contabile",
  daily: "Sincronizza ogni giorno",
  connect: "Collega banca",
  review: "Verifica movimenti",
  held: "In attesa di verifica",
  privateCount: "Privati",
  connected:
    "La prima importazione parte ora. Recupera fino a un anno di movimenti contabilizzati, in base ai dati che la banca rende disponibili.",
  failed: "Collegamento non riuscito. Riprova a collegare la banca.",
  consentFailure: {
    attemptUnavailable:
      "Il link di accesso alla banca è scaduto o è già stato usato. Scegli «Collega banca» per ricominciare.",
    denied:
      "L'accesso alla banca è stato annullato o rifiutato. Scegli «Collega banca» per riprovare.",
    noLinkedAccounts:
      "La banca ha autorizzato l'accesso, ma non ha inviato conti. Se mostra un elenco, seleziona almeno un conto. Altrimenti, un amministratore deve prima collegare la banca all'applicazione Enable Banking (Control Panel, Link accounts). Poi collega di nuovo la banca.",
    forbidden:
      "Solo un amministratore dell'azienda può collegare una banca. Chiedi a un amministratore di farlo.",
    ledgerAccountUnavailable:
      "Il conto bancario scelto in contabilità è inattivo o non accetta più registrazioni. Scegli un conto attivo e collega di nuovo la banca.",
    bankMismatch:
      "La banca ha confermato una banca o un tipo di conto diverso da quello scelto. Seleziona la banca e il tipo di conto confermati («Privato» o «Aziendale») e ripeti il collegamento.",
    consentExpired:
      "L'accesso concesso dalla banca è scaduto. Collega di nuovo la banca per autorizzare l'accesso.",
    providerUnavailable:
      "La banca o Enable Banking non ha risposto. Aspetta qualche minuto e collega di nuovo la banca.",
    providerRejected:
      "Enable Banking ha respinto la risposta della banca. Collega di nuovo la banca. Se fallisce due volte, scrivi all'assistenza e indica l'ora del tentativo.",
    applicationAccessDenied:
      "Enable Banking nega l'accesso a questa applicazione. Controlla lo stato dell'applicazione e collega di nuovo la banca.",
    invalidSession:
      "La banca ha inviato dati del conto che non riusciamo a leggere. Abbiamo registrato la causa. Scrivi all'assistenza e indica l'ora del tentativo.",
    unexpected:
      "Non è stato possibile salvare il collegamento. Abbiamo registrato la causa. Riprova tra qualche minuto.",
  },
  check: "Prova il servizio di collegamento bancario",
  active: "L’applicazione è attiva per la consultazione dei conti.",
  inactive:
    "L’accesso dell’applicazione alle informazioni sui conti è inattivo.",
  appUnavailable: "Stato dell’applicazione non disponibile.",
  linking:
    "Collega una banca per importare i movimenti contabilizzati. Quelli aziendali vanno in contabilità. Quelli da classificare aspettano la tua verifica.",
  pick: "Scegli un conto per vedere l'anteprima dei movimenti contabilizzati.",
  finishPeriod: "Chiudi il periodo",
  apply: "Esegui importazione",
  previewAction: "Anteprima importazione",
  dailyHint:
    "Scegli la data iniziale e controlla i fornitori riconosciuti prima di importare.",
  importFile: "Importa invece un file",
  title: "Conti bancari collegati",
  description: "Qui trovi automaticamente i nuovi movimenti della tua banca.",
  select: "Scegli un collegamento bancario",
  preview: "Solo anteprima",
  sync: "Sincronizza movimenti bancari",
  connection: "Collegamento bancario",
  consentUntil: "Consenso valido fino al",
  period: "Periodo contabile",
  imported: "Importati",
  skipped: "Già importati",
  unavailable:
    "Collegamento non disponibile. Verifica la connessione e i permessi sul conto.",
  consent:
    "Il consenso è scaduto. Rinnovalo presso la banca prima di sincronizzare.",
  rateLimit: "La banca è occupata. Riprova più tardi.",
  invalidResponse:
    "La banca ha restituito un estratto incompleto. La data di avanzamento è stata conservata.",
  windowTooLarge:
    "Il periodo contiene troppi movimenti. Importa un estratto conto più breve.",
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
    "Scegli il conto contabile su cui registrare questi movimenti. L'importazione parte subito dopo.",
  mapAction: "Registra su questo conto",
  importFirst: "Importa lo storico",
  importNew: "Importa i nuovi movimenti",
  importRunning: "Importazione dei movimenti contabilizzati dal {{date}}…",
  importRunningNew: "Importazione dei nuovi movimenti…",
  importRunningHint:
    "L'importazione richiede al massimo un minuto. Puoi restare su questa pagina.",
  importFailed: "Import interrotto",
  nextReview:
    "Indica quali movimenti sono aziendali e quali privati tra quelli che le tue regole non hanno riconosciuto ({{count}}).",
  nextMatch: "Abbina i movimenti aperti a fatture e ricevute ({{count}}).",
  nextDone:
    "Tutti i movimenti importati sono abbinati. I nuovi arrivano con il prossimo import.",
  reviewAction: "Verifica ora ({{count}})",
  matchAction: "Abbina i movimenti ({{count}})",
  balances: {
    title: "Verifica del saldo bancario",
    titleShort: "Verifica saldo",
    description:
      "Confronta giorno per giorno il saldo comunicato dalla banca con la tua contabilità. Dei pagamenti privati conta solo il totale giornaliero.",
    from: "Dal",
    to: "Al",
    feeds: "Conti bancari",
    rangeInvalid:
      "Scegli una data di inizio precedente a quella di fine. Le due date possono distare al massimo 400 giorni.",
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
      "Giorni con differenze: {{count}}. Controlla se mancano registrazioni contabili o se ci sono errori in quelle date.",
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
      "Variazione del saldo bancario = registrato + privato + non ancora registrato. «Non ancora registrato» comprende i movimenti senza scrittura e i pagamenti in attesa della tua verifica.",
    noFeeds: "Nessun collegamento bancario",
    noFeedsHint:
      "Collega una banca in «Conti bancari». La verifica parte con la prima sincronizzazione.",
    openCheck: "Verifica i saldi",
  },
  wallet: {
    title: "Leggi il wallet cripto",
    description:
      "Porta le tue transazioni cripto di Revolut tra i movimenti da controllare. Non viene registrato nulla in contabilità.",
    from: "Dal",
    action: "Leggi il wallet",
    read: "Transazioni lette",
    new: "Nuove",
    known: "Già da controllare o decise",
    unpriced: "Senza valore in EUR",
    notConfigured:
      "Per questa connessione bancaria non è configurato alcun wallet cripto.",
    checkInput: "Scegli una data di inizio che non sia nel futuro.",
    refused:
      "Revolut ha rifiutato la chiave del wallet. Controlla che sia attiva e possa leggere le transazioni.",
    unavailable:
      "Revolut non ha restituito l’elenco completo. Non è stato salvato nulla. Riprova tra qualche minuto.",
  },
};
