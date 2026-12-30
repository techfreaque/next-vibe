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
    title: "Solleciti di pagamento",
    titleShort: "Solleciti",
    description:
      "Quando i clienti ricevono un sollecito per una fattura non pagata, chi non lo riceve e cosa è già partito.",
    loadSuccess: "Solleciti caricati",
    saveTitle: "Modifica solleciti",
    saveTitleShort: "Modifica",
    saveDescription:
      "Imposta i giorni per tutti, crea una regola per un cliente o metti in pausa una singola fattura.",
    saveSuccess: "Salvato",
    companySection: "Per tutti i clienti",
    scheduleSection: "Quando parte il sollecito",
    customTextSection: "Il tuo testo nell'email (facoltativo)",
    overridesSection: "Clienti con una regola propria",
    holdsSection: "Fatture in pausa",
    upcomingSection: "Da inviare oggi",
    deliveriesSection: "Inviati finora",
    editAction: "Modifica",
    addOverrideAction: "Aggiungi cliente",
    addHoldAction: "Metti in pausa una fattura",
    placeDisputeHold: "Metti in pausa",
    releaseHold: "Riprendi i solleciti",
    removeOverride: "Rimuovi",
    runRemindersAction: "Leggi e invia",
    saveAction: "Salva",
    back: "Indietro",
    retry: "Riprova",
    pickCompany: "Scegli un'azienda per vedere i suoi solleciti",
    enabledLabel: "Attivi",
    disabledLabel: "Disattivati",
    excludedLabel: "Nessun sollecito",
    releasedLabel: "Pausa terminata",
    notConfigured: "Nessuno",
    daysBeforeDue: "{{days}} giorni prima della scadenza",
    daysAfterDue: "{{days}} giorni dopo la scadenza",
    noOverrides: "Per tutti i clienti vale la regola qui sopra.",
    noHolds: "Nessuna fattura è in pausa.",
    noUpcoming: "Oggi non c'è nessun sollecito da inviare.",
    noDeliveries: "Ancora niente inviato.",
    disabledBanner:
      "Nessun sollecito parte da solo. Puoi comunque inviarne uno da ogni fattura.",
    stageOrderInvalid: "Ogni sollecito deve arrivare dopo il precedente.",
    customerEmailRequired: "Scegli un cliente con un indirizzo email.",
    invoiceIdRequired: "Scegli una fattura.",
    invoiceNotInCompany: "Questa fattura è di un'altra azienda.",
    ownDays: "{{first}}, {{second}} e {{third}} giorni dopo la scadenza",
    pausedLabel: "In pausa",
    noUpcomingOff: "Attiva i solleciti e qui vedrai le fatture da sollecitare.",
  },
  run: {
    title: "Invia solleciti di pagamento",
    titleShort: "Invia solleciti",
    description:
      "Leggi prima ogni messaggio. Non parte nulla finché non lo invii.",
    success: "Solleciti inviati",
    previewRun: "Mostra messaggi",
    applyRun: "Invia tutti ({{count}})",
    openPolicy: "Impostazioni solleciti",
    empty: "Per questo giorno non c'è nessun sollecito",
    reviewAgain:
      "Alcuni solleciti sono cambiati nel frattempo e non sono partiti. Mostra di nuovo i messaggi e leggili.",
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
        "Questo cliente o questa fattura non riceve solleciti. Puoi cambiarlo nelle impostazioni dei solleciti.",
      paid: "Questa fattura è già pagata.",
      cancelled: "Questa fattura è stata annullata.",
    },
    emptyHint:
      "O nessuna fattura è abbastanza in ritardo, o i solleciti automatici sono disattivati. I giorni sono nelle impostazioni.",
  },
  stages: {
    pre_due: "Avviso prima della scadenza",
    stage_1: "1° sollecito",
    stage_2: "2° sollecito",
    stage_3: "3° sollecito",
  },
  deliveryStatus: {
    pending: "In attesa",
    sent: "Inviato",
    failed: "Fallito",
    stopped: "Non inviato",
    preview: "Non ancora inviato",
    skipped: "Saltato",
  },
  stopReasons: {
    paid: "Già pagata",
    disputed: "Il cliente la contesta",
    excluded: "Non riceve solleciti",
    cancelled: "Annullata",
    no_recipient: "Nessun indirizzo email",
  },
  arrangement: {
    action: "Annota la promessa di pagamento",
    note: "Quando ha detto che pagherà?",
    example: "Per esempio, venerdì prossimo",
    save: "Salva la promessa",
    saved: "Promessa di pagamento salvata",
    remaining:
      "La fattura è ancora da pagare. I solleciti restano in pausa finché non li riattivi.",
    pause:
      "I solleciti per questa fattura restano in pausa finché non li riattivi.",
    invoice: "Vedi fattura",
    overdue: "Fatture scadute",
  },
  holdReasons: {
    disputed: "Il cliente contesta la fattura",
    excluded: "Questa fattura non va sollecitata",
    arrangement: "Concordato un pagamento successivo",
  },
  actions: {
    save_policy: "Solleciti per tutti i clienti",
    upsert_customer_override: "Regola per un cliente",
    delete_customer_override: "Rimuovi la regola di un cliente",
    set_hold: "Metti in pausa i solleciti di una fattura",
    release_hold: "Riprendi i solleciti di una fattura",
  },
  fields: {
    companyId: "Azienda",
    action: "Cosa vuoi fare?",
    enabled: "Invia i solleciti automaticamente",
    excluded: "Non inviare nessun sollecito",
    preDueDays: "Avviso, giorni prima della scadenza (vuoto: nessuno)",
    stage1Days: "1° sollecito, giorni dopo la scadenza",
    stage2Days: "2° sollecito, giorni dopo la scadenza",
    stage3Days: "3° sollecito, giorni dopo la scadenza",
    customStage1Text: "Testo in più nel 1° sollecito",
    customStage2Text: "Testo in più nel 2° sollecito",
    customStage3Text: "Testo in più nel 3° sollecito",
    customerEmail: "Cliente",
    invoiceId: "Fattura",
    invoiceNumber: "Numero fattura",
    holdReason: "Motivo",
    holdNote: "Nota per te",
    asOfDate: "Da inviare il",
    dryRun: "Mostra soltanto, non inviare nulla",
    stage: "Sollecito",
    status: "Stato",
    stopReason: "Perché non inviato",
    openAmount: "Ancora da pagare",
    dueDate: "Data di scadenza",
    daysOverdue: "Giorni scaduti",
    attemptCount: "Tentativi",
    sentAt: "Inviato il",
    scheduledForDate: "Data",
    recipientEmail: "A",
    processedCount: "Fatture controllate",
    sentCount: "Inviati",
    previewCount: "Pronti per l'invio",
    stoppedCount: "Non inviati",
    failedCount: "Falliti",
    skippedCount: "Saltati",
    items: "Risultati",
    saved: "Salvato",
    canManage: "Può gestire",
    policy: "Per tutti i clienti",
    customerOverrides: "Clienti con una regola propria",
    holds: "Fatture in pausa",
    recentDeliveries: "Inviati finora",
    upcomingPreview: "Da inviare oggi",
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
  actionHints: {
    save_policy: "Vale per tutti i clienti senza una regola propria.",
    upsert_customer_override:
      "Non inviare solleciti a questo cliente, oppure inviali in altri giorni.",
    delete_customer_override: "Dopo vale di nuovo la regola per tutti.",
    set_hold:
      "Per questa fattura non parte nessun sollecito finché non chiudi la pausa.",
    release_hold: "Da ora questa fattura riceve di nuovo solleciti.",
  },
};
