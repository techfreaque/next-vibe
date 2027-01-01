import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  attachments: {
    label: "Allegati",
    hint: "Scegli o trascina fino a {{count}} documenti o immagini, per un massimo di {{size}} in totale.",
    description:
      "Negli strumenti, indica i percorsi o i riferimenti ai file salvati (@path).",
    invalid: "Scegli un documento o un’immagine in un formato supportato.",
    tooLarge: "Gli allegati possono occupare al massimo {{size}} in totale.",
    unreadable: "Impossibile leggere l’allegato.",
    tooMany: "Scegli al massimo {{count}} file.",
    remove: "Rimuovi gli allegati",
  },
  dailyMail: {
    previous: "Confronto con il periodo precedente",
    action:
      "Esamina i nuovi errori e gli avvisi finanziari prima di agire sulla base di queste cifre.",
    subject: "Stato giornaliero",
    window: "Stato della piattaforma nelle ultime {{hours}} ore",
    generated: "Generato",
    skipped: "Sezioni saltate",
    failed: "errore",
    missing: "Tabella {{table}} mancante",
    finance: "Finanze",
    signups: "Registrazioni",
    subscriptions: "Abbonamenti",
    credits: "Crediti",
    funnel: "Percorso di conversione",
    incidents: "Incidenti nelle attività",
    tasks: "Esecuzioni cron",
    errors: "Errori in produzione",
    newUsers: "Nuovi utenti",
    totalUsers: "Utenti totali",
    automated:
      "Registrazioni automatiche: {{count}} (incluse nei nuovi utenti)",
    wave: "Un’ondata di registrazioni ora condivide i crediti gratuiti: {{count}} account, {{wave}}. Annulla: {{command}}",
    activeSubs: "Abbonamenti attivi",
    newSubs: "Nuovi",
    canceled: "Annullati",
    spent: "Crediti spesi: {{credits}} ({{events}} eventi di utilizzo)",
    purchased: "Crediti acquistati",
    visits: "Visite",
    chats: "Chat",
    signup: "Registrazioni",
    paid: "Pagamenti",
    retained: "Utenti rimasti",
    opened: "Aperti nel periodo",
    open: "Aperti ora",
    runs: "Esecuzioni",
    failedRuns: "Non riuscite o scadute",
    distinct: "Errori distinti: {{count}} ({{total}} occorrenze)",
    occurrences: "{{count}} occorrenze",
  },
  category: "Casella della piattaforma",
  tag: "Casella della piattaforma",

  task: {
    description:
      "Compone il report interno giornaliero di stato e lo invia dalla casella della piattaforma",
  },

  send: {
    title: "Invia email della piattaforma",
    titleShort: "Invia email",
    description:
      "Invia un'email transazionale dalla casella della piattaforma e la archivia in Posta inviata",
    container: {
      title: "Invia email della piattaforma",
      description:
        "Un destinatario, un messaggio. Salvato nella cartella Posta inviata dopo la consegna.",
    },
    fields: {
      to: {
        label: "Destinatario",
        description: "Un singolo indirizzo email",
        placeholder: "nome@example.com",
      },
      subject: {
        label: "Oggetto",
        description: "Riga dell'oggetto",
        placeholder: "Di cosa si tratta?",
      },
      body: {
        label: "Messaggio",
        description: "Testo semplice",
        placeholder: "Scrivi il messaggio...",
      },
      html: {
        label: "Corpo HTML",
        description: "Versione HTML semplice facoltativa",
        placeholder: "<p>HTML facoltativo</p>",
      },
    },
    response: {
      messageId: "ID messaggio",
      from: "Da",
      to: "A",
      storedInSent: "Archiviato in Posta inviata",
      sentFolder: "Cartella Posta inviata",
      sentLastHour: "Inviate nell'ultima ora",
      rateLimitPerHour: "Limite orario",
      waiting: "In attesa di invio",
    },
    widget: {
      submit: "Invia email",
      submitting: "Invio in corso...",
      sent: "Email inviata",
      filed: "Archiviata in Posta inviata",
      waiting:
        "Non ancora inviata: limite orario raggiunto. L’email partirà da sola.",
      notFiled: "Consegnata, ma non archiviata in Posta inviata",
      yes: "Sì",
      no: "No",
    },
    success: {
      title: "Email inviata",
      description: "Il messaggio è stato consegnato al server di posta",
    },
  },

  inbox: {
    folders: {
      inbox: "Posta in arrivo",
      sent: "Posta inviata",
    },
    title: "Posta in arrivo della piattaforma",
    titleShort: "Posta in arrivo",
    description:
      "Elenca i messaggi recenti in INBOX della casella della piattaforma",
    container: {
      title: "Posta in arrivo della piattaforma",
      description:
        "I più recenti per primi. La lettura non segna mai un messaggio come letto.",
    },
    fields: {
      limit: {
        label: "Limite",
        description: "Quanti messaggi restituire (1-200)",
        placeholder: "20",
      },
      beforeUid: {
        label: "Prima di questo UID",
        description:
          "Mostra i messaggi precedenti a questo UID. Lascia vuoto per vedere i più recenti.",
      },
      unreadOnly: {
        label: "Solo non letti",
        description: "Restituisci solo i messaggi non letti",
      },
      folder: {
        label: "Cartella",
        description:
          "Cartella di posta da elencare (Posta in arrivo o Inviata)",
      },
    },
    response: {
      nextBeforeUid: "UID limite per la pagina successiva",
      address: "Casella",
      messages: {
        forwardedFrom: "Inoltrato da {{sender}}",
        forwardedFromLabel: "Mittente originale",
        title: "Messaggi",
        uid: "UID",
        from: "Da",
        subject: "Oggetto",
        date: "Data",
        snippet: "Anteprima",
        unread: "Non letto",
      },
    },
    widget: {
      clearFilters: "Azzera i filtri",
      search: "Cerca nella posta",
      previousPage: "Messaggi più recenti",
      nextPage: "Messaggi meno recenti",
      submit: "Aggiorna posta in arrivo",
      submitting: "Caricamento...",
      empty: "Nessun messaggio",
      emptyDescription: "Nessun risultato corrisponde a questi filtri.",
      unread: "Non letto",
      noSubject: "(nessun oggetto)",
      open: "Apri",
    },
    success: {
      title: "Posta in arrivo caricata",
      description: "Messaggi recuperati dalla casella della piattaforma",
    },
  },

  message: {
    attachmentExport: {
      title: "Salva allegato",
      description:
        "Esegui mail-read-attachment dalla CLI con l’UID del messaggio, il valore UIDVALIDITY della posta in arrivo e l’ID della parte mostrati da mail-read.",
      done: "Allegato salvato",
    },
    title: "Leggi email della piattaforma",
    titleShort: "Leggi email",
    description:
      "Recupera un messaggio INBOX della casella della piattaforma tramite UID",
    container: {
      title: "Leggi email della piattaforma",
      description: "Testo completo di un messaggio. Non lo segna come letto.",
    },
    fields: {
      uid: {
        label: "UID",
        description: "UID del messaggio dall'elenco della posta in arrivo",
        placeholder: "42",
      },
    },
    response: {
      uid: "UID",
      from: "Da",
      to: "A",
      subject: "Oggetto",
      date: "Data",
      messageId: "ID messaggio",
      unread: "Non letto",
      bodyText: "Corpo",
      attachments: {
        title: "Allegati",
        partId: "ID parte",
        filename: "Nome file",
        mimeType: "Tipo MIME",
        size: "Dimensione",
      },
    },
    widget: {
      submit: "Leggi messaggio",
      submitting: "Caricamento...",
      unread: "Non letto",
      noSubject: "(nessun oggetto)",
      unnamedAttachment: "(allegato senza nome)",
    },
    success: {
      title: "Messaggio caricato",
      description: "Messaggio recuperato dalla casella della piattaforma",
    },
  },

  report: {
    title: "Report giornaliero di stato",
    titleShort: "Report giornaliero",
    description:
      "Compone il report della piattaforma delle ultime 24 ore e lo invia dalla casella della piattaforma",
    container: {
      title: "Report giornaliero di stato",
      description:
        "Iscrizioni, abbonamenti, consumo crediti, funnel, problemi dei processi ed errori. Testo semplice.",
    },
    fields: {
      to: {
        label: "Destinatario",
        description:
          "Lascia vuoto per usare l'indirizzo configurato per i report",
        placeholder: "nome@example.com",
      },
      dryRun: {
        label: "Solo anteprima",
        description: "Compone il report senza inviarlo",
      },
    },
    response: {
      subject: "Oggetto",
      body: "Report",
      recipient: "Destinatario",
      sent: "Inviato",
      sections: "Sezioni incluse",
      skippedSections: "Sezioni saltate",
    },
    widget: {
      submit: "Invia report",
      submitting: "Composizione...",
      sent: "Report inviato",
      preview: "Anteprima",
    },
    success: {
      title: "Report pronto",
      description: "Il report giornaliero di stato è stato composto",
    },
  },

  replyProtection: {
    allowSecondReply: "Consenti una seconda risposta",
    secondReplyReason: "Motivo della seconda risposta",
    answered: "Risposta inviata",
    inReplyTo: "ID del messaggio in In-Reply-To",
    references: "References",
    referencesDescription:
      "Inserisci gli ID dei messaggi separati da spazi, dal più vecchio al più recente. Se In-Reply-To è vuoto, l’ultimo ID indica il messaggio a cui rispondi.",
  },
  ops: {
    readEInvoice: "Leggi come fattura elettronica",
    replyDraft: {
      title: "Salva bozza di risposta",
      description:
        "Salva una risposta nella cartella Bozze della casella per la revisione.",
      folder: "Cartella Bozze",
      done: "Bozza salvata",
      submit: "Salva bozza",
      submitting: "Salvataggio bozza…",
    },
    unreadCount: "Non letti",
    matchingCount: "Messaggi corrispondenti",
    uidValidity: {
      label: "Validità UID posta in arrivo",
      description:
        "Copia il valore di validità UID dall'elenco della posta in arrivo.",
    },
    body: {
      label: "Messaggio Markdown",
      description:
        "Usa titoli, elenchi e tabelle. L'email include anche una copia in testo semplice.",
    },
    tagLinks: {
      label: "Aggiungi tag ai link outreach",
      description:
        "Aggiunge parametri UTM ai link di unbottled.ai. Lascia disattivo per backlink e articoli.",
    },
    utmCampaign: "Campagna UTM (facoltativo)",
    utmContent: "Contenuto UTM (facoltativo)",
    markSeen: {
      title: "Segna email come lette",
      description:
        "Segna specifici messaggi della posta in arrivo come letti tramite i loro UID IMAP.",
      uids: "UID dei messaggi",
      uidDescription: "Copia ogni UID dall'elenco della posta in arrivo.",
      marked: "Segnati come letti",
      missing: "UID non trovati nella posta in arrivo",
      none: "Nessuno",
      submit: "Segna come letti",
      submitting: "Aggiornamento…",
      done: "Stato email aggiornato",
      doneDescription: "Verifica quali UID sono stati segnati e quali mancano.",
    },
    suppression: {
      title: "Importa regole di esclusione",
      description:
        "Aggiungi regole per indirizzi e domini alla lista condivisa di esclusione.",
      digests: "Impronte delle regole",
      digestDescription:
        "Inserisci le impronte SHA-256 minuscole delle regole normalizzate.",
      accepted: "Regole accettate",
      added: "Nuove regole aggiunte",
      submit: "Importa regole",
      importing: "Importazione…",
      done: "Regole di esclusione importate",
      doneDescription:
        "Le regole accettate sono attive per le risposte della casella e gli invii Markdown.",
    },
    ticketRef: {
      label: "Salvata sul ticket",
      description:
        "Ticket su cui è stata salvata questa email come risposta del supporto. Vuoto se l'oggetto non indica un ticket.",
    },
    reply: {
      title: "Rispondi all'email",
      description:
        "Invia una risposta in Markdown nella conversazione del messaggio selezionato. Se l'oggetto contiene un numero di ticket come [#T-42] e la risposta è diretta al cliente di quel ticket, viene salvata anche sul ticket come risposta del supporto.",
      submit: "Invia risposta",
    },
    send: {
      title: "Invia email Markdown",
      description:
        "Invia un messaggio dalla casella di Thea a un destinatario. Inserisci un numero di ticket come [#T-42] nell'oggetto per salvare l'email anche su quel ticket come risposta del supporto.",
      recipient: "Inserisci l'indirizzo email del destinatario.",
    },
    fileInvoice: {
      title: "Archivia allegato come fattura fornitore",
      titleShort: "Archivia fattura allegata",
      description:
        "Recupera un PDF allegato a un messaggio in arrivo e lo elabora nel flusso di caricamento fatture fornitori (estrazione dati, deduplicazione SHA-256, abbinamento bancario e bozza).",
      fields: {
        partId: {
          label: "ID parte allegato",
          description: "ID parte dell'allegato PDF ottenuto da mail-read.",
          placeholder: "2",
        },
        companyId: {
          label: "Azienda",
          description: "L'azienda che ha ricevuto la fattura.",
        },
        vendorId: {
          label: "Fornitore",
          description: "Il fornitore che ha inviato la fattura.",
        },
        filename: {
          label: "Nome file",
          description:
            "Nome alternativo facoltativo per il file archiviato. Di default usa il nome dell'allegato.",
        },
        debitAccountId: {
          label: "Contabilizza sul conto",
          description:
            "Conto di costo per questa fattura, oppure il conto prepagato per le ricariche.",
        },
        reference: {
          label: "Numero fattura",
          description: "Correggilo se la lettura non è corretta.",
        },
        date: {
          label: "Data fattura",
          description: "Data stampata sulla fattura.",
        },
        currency: {
          label: "Valuta",
          description: "Valuta della fattura.",
        },
        grossAmount: {
          label: "Totale IVA inclusa",
          description:
            "Importo fatturato dal fornitore, imposte incluse, con il punto per i decimali, es. 119.00.",
        },
        taxAmount: {
          label: "Imposta",
          description:
            "Imposta indicata in fattura. Inserisci 0 se non ne è indicata alcuna.",
        },
        bankDraftBillId: {
          label: "Pagamento già registrato",
          description:
            "Fattura creata dal movimento bancario che attende ancora questo giustificativo.",
        },
        dryRun: {
          label: "Leggi solo, non salvare",
          description:
            "Mostra cosa è stato estratto e il pagamento corrispondente senza salvare la fattura.",
        },
      },
      response: {
        documentSha256: "SHA-256 del documento",
        outcome: "Esito",
        extracted: "Letto dal PDF",
        issue: "Problema di lettura",
        missing: "Ancora mancante",
        billId: "Fattura",
        archivedOriginalId: "Originale archiviato",
        bankMatches: "Pagamenti bancari corrispondenti",
      },
      widget: {
        actionButton: "Archivia come fattura fornitore",
        attachmentSummary: "Allegato",
      },
      success: {
        title: "Fattura allegata elaborata",
        description:
          "Il PDF allegato è stato elaborato tramite il caricamento fatture fornitori.",
      },
    },
  },

  errors: {
    replyAlreadySent:
      "Una risposta con oggetto «{{subject}}» è già stata inviata alle {{time}}.",
    replyReserved:
      "Alle {{time}} è stata riservata una risposta con oggetto «{{subject}}». L’invio è in corso o non è stato possibile confermarlo.",
    secondReplyReasonRequired: "Indica il motivo della seconda risposta.",
    invalidReplyHeaders:
      "Usa ID di messaggio validi in In-Reply-To e References.",
    replyCheckFailed:
      "Non è stato possibile verificare o riservare l’invio della risposta. Nessuna email è stata inviata.",
    mailDeliveryFailed:
      "Il server di posta non ha potuto accettare il messaggio.",
    mailConnectionFailed: "Impossibile connettersi alla casella di posta.",
    cannotReply: "Questo messaggio deve avere un solo indirizzo di risposta.",
    replyInvalidMessageId: "Il Message-ID di questo messaggio non è valido.",
    replySelfAddress: "L’indirizzo di risposta appartiene a questa casella.",
    replyOriginalUnresolved:
      "Impossibile identificare il messaggio originale nell’inoltro.",
    staleInbox:
      "Gli ID della posta in arrivo sono cambiati. Aggiorna la posta in arrivo e usa gli ID attuali.",
    suppressionUnavailable:
      "La lista condivisa di esclusione non è disponibile.",
    suppressedRecipient: "Il destinatario è nella lista di esclusione.",
    neverContactRecipient:
      "Questo indirizzo è nella lista dei contatti vietati. Non è stato inviato nulla.",
    unauthorized: {
      title: "Non autorizzato",
      description: "Autenticazione richiesta",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Solo gli amministratori possono usare la casella della piattaforma",
    },
    server: {
      title: "Errore del server",
      description: "Richiesta alla casella della piattaforma non riuscita",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore imprevisto",
    },
    validation: {
      title: "Errore di validazione",
      description: "Parametri della richiesta non validi",
    },
    notConfigured:
      "La casella della piattaforma non è configurata. Imposta THEA_MAIL_ADDRESS, THEA_MAIL_HOST e THEA_MAIL_PASSWORD.",
    invalidRecipient:
      "Il destinatario deve essere un singolo indirizzo email valido",
    noRecipient:
      "Nessun destinatario. Indicane uno o imposta THEA_MAIL_REPORT_TO.",
    smtpFailed: "Il server di posta ha rifiutato il messaggio: {{error}}",
    imapFailed: "Impossibile raggiungere la casella: {{error}}",
    messageNotFound:
      "Nessun messaggio con questo UID in questa cartella. Ogni cartella numera i propri messaggi: prenda UID e cartella da system-mail-inbox.",
    attachmentNotFound:
      "Nessun allegato con questo ID parte in questo messaggio",
    attachmentNotPdf: "L'allegato selezionato non è un file PDF valido.",
    attachmentTooLarge: "L'allegato selezionato supera i 2 MB.",
    reportFailed: "Impossibile comporre il report: {{error}}",
  },
};
