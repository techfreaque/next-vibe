import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Fatturazione",
  tags: {
    payment: "pagamento",
    invoice: "fattura",
    reminders: "solleciti",
    dunning: "recupero",
  },
  cron: {
    name: "Esecutore solleciti di pagamento fatture",
    description:
      "Valuta le fatture aperte scadute per le aziende abilitate e invia solleciti scaglionati.",
  },
  policy: {
    title: "Politica di sollecito pagamenti",
    titleShort: "Politica solleciti",
    description:
      "Configura le scadenze dei solleciti automatici, le esclusioni clienti, i blocchi per contestazione e la cronologia invii.",
    loadSuccess: "Politica di sollecito caricata",
    saveTitle: "Aggiorna politica di sollecito",
    saveTitleShort: "Aggiorna politica",
    saveDescription:
      "Salva le scadenze dei solleciti aziendali, le eccezioni per cliente o i blocchi sulle fatture.",
    saveSuccess: "Politica di sollecito aggiornata",
    companySection: "Politica predefinita dell'azienda",
    scheduleSection: "Calendario delle fasi",
    customTextSection: "Messaggi opzionali per fase",
    overridesSection: "Eccezioni ed esclusioni clienti",
    holdsSection: "Blocchi per contestazione o sospensione",
    upcomingSection: "Anteprima prossimi solleciti",
    deliveriesSection: "Invii recenti di solleciti",
    editAction: "Modifica politica",
    addOverrideAction: "Aggiungi eccezione cliente",
    addHoldAction: "Imposta blocco",
    placeDisputeHold: "Blocco contestazione",
    releaseHold: "Rimuovi blocco",
    removeOverride: "Rimuovi eccezione",
    runRemindersAction: "Esegui solleciti",
    saveAction: "Salva modifiche",
    back: "Indietro",
    retry: "Riprova",
    pickCompany:
      "Seleziona un'azienda per gestire le politiche di sollecito pagamenti",
    enabledLabel: "Solleciti automatici abilitati",
    disabledLabel: "Solleciti automatici disabilitati",
    excludedLabel: "Escluso",
    activeLabel: "Attivo",
    releasedLabel: "Rilasciato",
    notConfigured: "Non configurato",
    daysBeforeDue: "{{days}} giorni prima della scadenza",
    daysAfterDue: "{{days}} giorni di ritardo",
    noOverrides: "Nessuna eccezione o esclusione cliente configurata.",
    noHolds: "Nessun blocco registrato sulle fatture.",
    noUpcoming: "Nessuna fattura idonea per un sollecito al momento.",
    noDeliveries: "Nessun invio di solleciti ancora registrato.",
    disabledBanner:
      "I solleciti automatici sono disabilitati per questa azienda. Abilitali nelle impostazioni quando sei pronto.",
    stageOrderInvalid:
      "Le fasi devono essere strettamente crescenti (Fase 1 < Fase 2 < Fase 3).",
    customerEmailRequired:
      "È richiesta un'e-mail cliente valida per creare un'eccezione.",
    invoiceIdRequired:
      "Seleziona una fattura appartenente a questa azienda per aggiornare il blocco.",
    invoiceNotInCompany:
      "La fattura non è stata trovata nell'azienda selezionata.",
  },
  run: {
    title: "Esegui solleciti di pagamento",
    titleShort: "Sollecita",
    description:
      "Visualizza l'anteprima o invia solleciti per le fatture aperte scadute.",
    success: "Esecuzione solleciti completata",
    previewRun: "Controlla i messaggi",
    applyRun: "Invia i solleciti verificati",
    openPolicy: "Politica solleciti",
    empty: "Nessuna fattura ha richiesto azioni di sollecito per questa data.",
    companyDisabled:
      "I solleciti automatici sono attualmente disabilitati per questa azienda.",
    reviewAgain:
      "Alcuni solleciti sono cambiati o non possono più essere inviati. Controlla i messaggi aggiornati prima di riprovare.",
    single: {
      title: "Sollecito di pagamento",
      hint: "Leggi il messaggio, poi invialo. Prima non parte nulla.",
      subject: "Oggetto",
      send: "Invia sollecito",
      sent: "Sollecito inviato",
      sentHint: "È stato inviato a {{email}}.",
      failed: "Il sollecito non è partito",
      changed:
        "La fattura o il cliente sono cambiati da quando hai letto il messaggio. Rileggilo prima di inviarlo.",
      showAgain: "Mostra di nuovo il messaggio",
      allSent: "L'ultimo sollecito è già partito",
      nothing:
        "Per questa fattura sono già partiti tutti e tre i solleciti. Chiama il cliente o concorda una nuova data.",
      notNeeded: "Nessun sollecito necessario",
      noEmail:
        "Il cliente non ha un indirizzo email. Aggiungilo alla sua scheda, poi torna qui.",
      disputed: "Questa fattura è contestata. Prima risolvi la contestazione.",
      excluded:
        "Questo cliente o questa fattura è escluso dai solleciti. Puoi cambiarlo nelle regole dei solleciti.",
      paid: "Questa fattura è già pagata.",
      cancelled: "Questa fattura è stata annullata.",
    },
  },
  stages: {
    pre_due: "Avviso pre-scadenza",
    stage_1: "1° sollecito",
    stage_2: "2° sollecito",
    stage_3: "3° sollecito",
  },
  deliveryStatus: {
    pending: "In attesa",
    sent: "Inviato",
    failed: "Fallito",
    stopped: "Interrotto",
    preview: "Anteprima",
    skipped: "Saltato",
  },
  stopReasons: {
    paid: "Pagata / saldata",
    disputed: "Contestata",
    excluded: "Esclusa",
    cancelled: "Annullata",
    no_recipient: "E-mail destinatario mancante",
  },
  holdReasons: {
    disputed: "Fattura contestata",
    excluded: "Esclusa dai solleciti",
    arrangement: "Accordo di pagamento",
  },
  actions: {
    save_policy: "Politica aziendale",
    upsert_customer_override: "Eccezione / esclusione cliente",
    delete_customer_override: "Rimuovi eccezione cliente",
    set_hold: "Imposta blocco fattura",
    release_hold: "Rimuovi blocco fattura",
  },
  fields: {
    companyId: "Azienda",
    action: "Operazione",
    enabled: "Abilita solleciti automatici",
    excluded: "Escludi dai solleciti automatici",
    preDueDays: "Avviso pre-scadenza (giorni prima)",
    stage1Days: "1° sollecito (giorni di ritardo)",
    stage2Days: "2° sollecito (giorni di ritardo)",
    stage3Days: "3° sollecito (giorni di ritardo)",
    customStage1Text: "Nota personalizzata 1° sollecito",
    customStage2Text: "Nota personalizzata 2° sollecito",
    customStage3Text: "Nota personalizzata 3° sollecito",
    customerEmail: "E-mail cliente",
    invoiceId: "Fattura",
    invoiceNumber: "Numero fattura",
    holdReason: "Motivo del blocco",
    holdNote: "Nota blocco",
    asOfDate: "Data di riferimento (AAAA-MM-GG)",
    dryRun: "Solo anteprima",
    stage: "Fase",
    status: "Stato",
    stopReason: "Motivo interruzione",
    openAmount: "Saldo aperto",
    dueDate: "Data di scadenza",
    daysOverdue: "Giorni scaduti",
    attemptCount: "Tentativi",
    sentAt: "Inviato il",
    scheduledForDate: "Data pianificata",
    recipientEmail: "Destinatario",
    processedCount: "Valutate",
    sentCount: "Inviati",
    previewCount: "Anteprima",
    stoppedCount: "Interrotti",
    failedCount: "Falliti",
    skippedCount: "Saltati",
    items: "Risultati",
    saved: "Salvato",
    canManage: "Può gestire",
    policy: "Politica predefinita",
    customerOverrides: "Eccezioni clienti",
    holds: "Blocchi fatture",
    recentDeliveries: "Invii recenti",
    upcomingPreview: "Anteprima prossimi",
  },
  email: {
    templateName: "Sollecito di pagamento fattura",
    templateDescription:
      "Avviso di sollecito con saldo residuo, coordinate bancarie e link alla fattura.",
    templateCategory: "Fatturazione",
    preview: {
      companyName: {
        label: "Azienda emittente",
        description: "Nome dell'azienda che invia il sollecito",
      },
      invoiceNumber: {
        label: "Numero fattura",
        description: "Riferimento della fattura",
      },
      stage: {
        label: "Fase",
        description: "pre_due, stage_1, stage_2 o stage_3",
      },
      openAmountFormatted: {
        label: "Saldo aperto",
        description: "Importo residuo formattato con valuta",
      },
      dueDate: {
        label: "Data di scadenza",
        description: "Data di scadenza originale",
      },
    },
    subject: {
      pre_due: "Scadenza imminente fattura {{invoiceNumber}} ({{companyName}})",
      stage_1:
        "Sollecito di pagamento fattura {{invoiceNumber}} ({{companyName}})",
      stage_2:
        "Secondo sollecito di pagamento fattura {{invoiceNumber}} ({{companyName}})",
      stage_3:
        "Ultimo sollecito di pagamento fattura {{invoiceNumber}} ({{companyName}})",
    },
    headline: {
      pre_due: "Scadenza fattura imminente",
      stage_1: "Sollecito di pagamento",
      stage_2: "Secondo sollecito di pagamento",
      stage_3: "Ultimo sollecito di pagamento",
    },
    previewText:
      "Fattura {{invoiceNumber}}: saldo aperto {{amount}}, scadenza {{dueDate}}.",
    greeting: "Gentile {{customerName}},",
    greetingFallback: "Gentile cliente,",
    intro: {
      pre_due:
        "Le ricordiamo che la fattura {{invoiceNumber}} di {{companyName}} scade il {{dueDate}}. Il saldo residuo è {{amount}}.",
      stage_1:
        "Secondo i nostri registri, la fattura {{invoiceNumber}} di {{companyName}} era in scadenza il {{dueDate}} e presenta un saldo residuo di {{amount}}.",
      stage_2:
        "Le ricordiamo nuovamente la fattura {{invoiceNumber}} di {{companyName}}, scaduta il {{dueDate}}, con saldo aperto di {{amount}}.",
      stage_3:
        "La fattura {{invoiceNumber}} di {{companyName}}, scaduta il {{dueDate}}, risulta ancora aperta per {{amount}}. La preghiamo di provvedere al pagamento o di contattarci per chiarimenti.",
    },
    detailsHeading: "Dettagli fattura e pagamento",
    invoiceLabel: "Numero fattura: {{invoiceNumber}}",
    dueDateLabel: "Data di scadenza: {{dueDate}}",
    openAmountLabel: "Saldo residuo: {{amount}}",
    referenceLabel: "Causale di pagamento: {{reference}}",
    variableSymbolLabel: "Simbolo variabile: {{variableSymbol}}",
    accountHolderLabel: "Intestatario conto: {{accountHolder}}",
    ibanLabel: "IBAN: {{iban}}",
    bicLabel: "BIC / SWIFT: {{bic}}",
    viewInvoiceCta: "Visualizza fattura e opzioni di pagamento",
    viewInvoiceLinkLine: "Visualizza fattura online: {{paymentUrl}}",
    alreadyPaidNote:
      "Se ha già effettuato il pagamento, la preghiamo di ignorare questo avviso.",
    signoff: "Cordiali saluti,\n{{companyName}}",
  },
  errors: {
    validation: {
      title: "Controlla i dati",
      description:
        "Verifica le date, gli intervalli delle fasi e i campi obbligatori.",
    },
    network: {
      title: "Errore di rete",
      description: "Controlla la connessione e riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per gestire i solleciti di pagamento delle fatture.",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Il tuo ruolo aziendale non consente questa azione.",
    },
    notFound: {
      title: "Record non trovato",
      description: "L'azienda o la fattura richiesta non esiste.",
    },
    server: {
      title: "Operazione non riuscita",
      description: "Si è verificato un errore imprevisto. Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Si è verificato un errore imprevisto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Le modifiche sono ancora presenti in questo modulo.",
    },
    conflict: {
      title: "Azione bloccata",
      description: "Lo stato del sollecito ha impedito questo aggiornamento.",
    },
  },
};
