import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Mailbox della piattaforma",
  tag: "Mailbox della piattaforma",

  task: {
    description:
      "Componi il report di stato interno giornaliero e invialo dalla casella di posta della piattaforma",
  },

  send: {
    title: "Inviare la piattaforma Mail",
    titleShort: "Invia la mail",
    description:
      "Inviare una e-mail transazionale dalla casella di posta della piattaforma e file in Sent",
    container: {
      title: "Inviare la piattaforma Mail",
      description:
        "Un destinatario, un messaggio. Conservato nella cartella di immissione dopo la consegna.",
    },
    fields: {
      to: {
        label: "Recipiente",
        description: "Un unico indirizzo email",
        placeholder: "name@example.com",
      },
      subject: {
        label: "Oggetto",
        description: "Oggetto",
        placeholder: "Di che si tratta?",
      },
      body: {
        label: "Messaggio",
        description: "Corpo in tessuto di pianura",
        placeholder: "Scrivi il messaggio...",
      },
      html: {
        label: "Corpo HTML",
        description: "Versione semplice opzionale HTML",
        placeholder: "<p> opzionale HTML </p>",
      },
    },
    response: {
      messageId: "Messaggio ID",
      from: "Da",
      to: "A",
      storedInSent: "Archiviato in Sent",
      sentFolder: "Cartella di ingresso",
      sentLastHour: "Inviato nell'ultima ora",
      rateLimitPerHour: "Limite oraria",
    },
    widget: {
      submit: "Invia mail",
      submitting: "Invio in corso…",
      sent: "Mail inviata",
      filed: "Archiviato in Sent",
      notFiled: "Consegnato, ma non depositato in Sent",
      yes: "Sì.",
      no: "No.",
    },
    success: {
      title: "Mail inviata",
      description: "Il messaggio è stato consegnato al server di posta",
    },
  },

  inbox: {
    title: "Posto di accesso alla piattaforma",
    titleShort: "Posta della piattaforma",
    description:
      "Elenca i messaggi INBOX recenti della casella di posta della piattaforma",
    container: {
      title: "Posto di accesso alla piattaforma",
      description:
        "Prima e' il piu' nuovo. La lettura non segna mai un messaggio come letto.",
    },
    fields: {
      limit: {
        label: "Limite",
        description: "Quanti messaggi restituire (1-200)",
        placeholder: "20",
      },
      unreadOnly: {
        label: "Solo per non aver letto",
        description: "Solo restituire messaggi non letti",
      },
    },
    response: {
      address: "Mailbox",
      messages: {
        forwardedFrom: "Inoltrato da {{sender}}",
        forwardedFromLabel: "Mittente originale",
        title: "Messaggi",
        uid: "UID",
        from: "Da",
        subject: "Oggetto",
        date: "Data",
        snippet: "Snippet",
        unread: "Non c'è",
      },
    },
    widget: {
      submit: "Posta di riserva",
      submitting: "Caricamento...",
      empty: "Nessun messaggio",
      emptyDescription: "Niente corrisponde a questi filtri.",
      unread: "Non c'è",
      noSubject: "(non soggetto)",
      open: "Aperto",
    },
    success: {
      title: "Posta in arrivo",
      description:
        "Messaggi recuperati dalla casella di posta della piattaforma",
    },
  },

  message: {
    title: "Leggi la Piattaforma",
    titleShort: "Leggi la mail",
    description:
      "Ottieni un messaggio INBOX della casella di posta della piattaforma da UID",
    container: {
      title: "Leggi la Piattaforma",
      description: "Corpo pieno di un messaggio. Non lo segna come letto.",
    },
    fields: {
      uid: {
        label: "UID",
        description: "Messaggio UID dall'elenco delle caselle di posta",
        placeholder: "42",
      },
    },
    response: {
      uid: "UID",
      from: "Da",
      to: "A",
      subject: "Oggetto",
      date: "Data",
      messageId: "Messaggio ID",
      unread: "Non c'è",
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
      submit: "Leggi il messaggio",
      submitting: "Caricamento...",
      unread: "Non c'è",
      noSubject: "(non soggetto)",
      unnamedAttachment: "(allegato senza nome)",
    },
    success: {
      title: "Messaggio caricato",
      description:
        "Messaggio recuperato dalla casella di posta della piattaforma",
    },
  },

  report: {
    title: "Rapporto sullo stato giornaliero",
    titleShort: "Rapporto giornaliero",
    description:
      "Componi l'ultimo report della piattaforma 24h e invialo dalla casella di posta della piattaforma",
    container: {
      title: "Rapporto sullo stato giornaliero",
      description:
        "Segnali, abbonamenti, spesa di credito, imbuto, incidenti di attività e errori. Testo normale.",
    },
    fields: {
      to: {
        label: "Recipiente",
        description:
          "Lasciare vuoto per utilizzare l'indirizzo del report configurato",
        placeholder: "name@example.com",
      },
      dryRun: {
        label: "Anteprima solo",
        description: "Componi il rapporto ma non inviarlo",
      },
    },
    response: {
      subject: "Oggetto",
      body: "Relazione",
      recipient: "Recipiente",
      sent: "Inviato",
      sections: "Sezioni incluse",
      skippedSections: "Sezioni saltate",
    },
    widget: {
      submit: "Invia rapporto",
      submitting: "Comporre...",
      sent: "Relazione inviata",
      preview: "Anteprima",
    },
    success: {
      title: "Rapporto pronto",
      description: "Il rapporto di stato giornaliero è stato composto",
    },
  },

  ops: {
    replyDraft: {
      title: "Salva bozza di risposta",
      description:
        "Salva una risposta nella cartella Bozze della posta per poterla rivedere.",
      folder: "Cartella Bozze",
      done: "Bozza salvata",
      submit: "Salva bozza",
      submitting: "Salvataggio della bozza…",
    },
    unreadCount: "Da leggere",
    matchingCount: "Messaggi corrispondenti",
    uidValidity: {
      label: "Validità UID della posta in arrivo",
      description: "Copia il valore dall’elenco dei messaggi.",
    },
    body: {
      label: "Messaggio in Markdown",
      description:
        "Puoi usare titoli, elenchi e tabelle. L’email include anche una versione in testo semplice.",
    },
    tagLinks: {
      label: "Aggiungi UTM ai link promozionali",
      description:
        "Aggiunge parametri UTM ai link unbottled.ai. Lascia disattivato per articoli e backlink.",
    },
    utmCampaign: "Campagna UTM (facoltativa)",
    utmContent: "Contenuto UTM (facoltativo)",
    markSeen: {
      title: "Segna le email come lette",
      description:
        "Segna come letti i messaggi selezionati tramite i loro UID IMAP.",
      uids: "UID dei messaggi",
      uidDescription: "Copia ogni UID dall’elenco dei messaggi.",
      marked: "Segnati come letti",
      missing: "UID assenti dalla posta in arrivo",
      none: "Nessuno",
      submit: "Segna come letto",
      submitting: "Aggiornamento…",
      done: "Stato di lettura aggiornato",
      doneDescription:
        "Verifica quali UID sono stati segnati come letti e quali mancano.",
    },
    suppression: {
      title: "Importa regole di esclusione",
      description:
        "Aggiungi indirizzi e domini alla lista di esclusione condivisa.",
      digests: "Impronte delle regole",
      digestDescription:
        "Inserisci in minuscolo le impronte SHA-256 delle regole normalizzate.",
      accepted: "Regole accettate",
      added: "Nuove regole",
      submit: "Importa regole",
      importing: "Importazione in corso…",
      done: "Regole di esclusione importate",
      doneDescription:
        "Le regole sono attive per le risposte e gli invii in Markdown.",
    },
    ticketRef: {
      label: "Salvata nel ticket",
      description:
        "Ticket in cui questa email è salvata come risposta del supporto. Vuoto se l’oggetto non indica alcun ticket.",
    },
    reply: {
      title: "Rispondi a un’email",
      description:
        "Invia una risposta Markdown nella conversazione del messaggio selezionato. Se l’oggetto contiene un numero di ticket come [#T-42] e la risposta va al cliente di quel ticket, viene salvata anche nel ticket come risposta del supporto.",
      submit: "Invia risposta",
    },
    send: {
      title: "Invia email in Markdown",
      description:
        "Invia un messaggio dalla casella Thea a un solo destinatario. Inserisci nell’oggetto un numero di ticket come [#T-42] e l’email viene salvata anche in quel ticket come risposta del supporto.",
      recipient: "Inserisci l’indirizzo email del destinatario.",
    },
    fileInvoice: {
      title: "Registra allegato come fattura fornitore",
      titleShort: "Registra fattura allegata",
      description:
        "Recupera un PDF allegato a un messaggio in arrivo e lo elabora tramite il flusso di caricamento fatture fornitore (lettura, deduplicazione SHA-256, abbinamento bancario, bozza).",
      fields: {
        partId: {
          label: "ID parte dell’allegato",
          description: "ID parte dell’allegato PDF restituito da mail-read.",
          placeholder: "2",
        },
        companyId: {
          label: "Azienda",
          description: "L’azienda che ha ricevuto la fattura.",
        },
        vendorId: {
          label: "Fornitore",
          description: "Il fornitore che ha inviato la fattura.",
        },
        filename: {
          label: "Nome file",
          description:
            "Nome facoltativo per l’archivio. Se vuoto usa il nome dell’allegato.",
        },
        debitAccountId: {
          label: "Conto di imputazione",
          description:
            "Conto di costo per questa fattura o conto prepagato per le ricariche.",
        },
        reference: {
          label: "Numero fattura",
          description: "Correggilo se la lettura non è corretta.",
        },
        date: {
          label: "Data fattura",
          description: "Data indicata sulla fattura.",
        },
        currency: {
          label: "Valuta",
          description: "Valuta della fattura.",
        },
        grossAmount: {
          label: "Totale imposte incluse",
          description:
            "Importo totale fatturato con il punto per i decimali, es. 119.00.",
        },
        taxAmount: {
          label: "Imposta",
          description: "Imposta indicata sulla fattura. 0 se assente.",
        },
        bankDraftBillId: {
          label: "Pagamento già registrato",
          description:
            "Bozza creata dal pagamento bancario in attesa di questa fattura.",
        },
        dryRun: {
          label: "Solo lettura, senza salvare",
          description:
            "Mostra i dati letti e i pagamenti corrispondenti senza salvare una fattura.",
        },
      },
      response: {
        documentSha256: "SHA-256 del documento",
        outcome: "Esito",
        extracted: "Letto dal PDF",
        issue: "Problema di lettura",
        missing: "Campi mancanti",
        billId: "Fattura",
        archivedOriginalId: "Originale archiviato",
        bankMatches: "Pagamenti bancari corrispondenti",
      },
      widget: {
        actionButton: "Registra come fattura fornitore",
        attachmentSummary: "Allegato",
      },
      success: {
        title: "Allegato fattura elaborato",
        description:
          "Il PDF allegato è stato elaborato tramite il caricamento fatture fornitore.",
      },
    },
  },

  errors: {
    mailDeliveryFailed: "Il server di posta non ha accettato il messaggio.",
    mailConnectionFailed: "Impossibile connettersi alla casella.",
    cannotReply:
      "Il messaggio richiede un Message-ID valido e un solo indirizzo di risposta.",
    staleInbox:
      "Gli identificativi della casella sono cambiati. Aggiorna l’elenco e usa gli UID attuali.",
    suppressionUnavailable:
      "La lista di esclusione condivisa non è disponibile.",
    suppressedRecipient: "Il destinatario è nella lista di esclusione.",
    unauthorized: {
      title: "Autenticazione richiesta",
      description: "Accedi per continuare",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Solo gli amministratori possono utilizzare la casella di posta della piattaforma",
    },
    server: {
      title: "Errore del server",
      description: "La richiesta di mailbox della piattaforma è fallita",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore sconosciuto",
    },
    validation: {
      title: "Errore di convalida",
      description: "Parametri della richiesta non validi",
    },
    notConfigured:
      "La casella di posta della piattaforma non è configurata. Impostare THEA_MAIL_ADDRESS, THEA_MAIL_HOST e THEA_MAIL_PASSWORD.",
    invalidRecipient:
      "Il destinatario deve essere un unico indirizzo email valido",
    noRecipient:
      "Nessun destinatario. Passare uno o impostare THEA_MAIL_REPORT_TO.",
    rateLimited:
      "Limite di invio orario raggiunto ({{sent}} di {{limit}}). Riprova più tardi.",
    smtpFailed: "Il server di posta ha respinto il messaggio: {{error}}",
    imapFailed: "Non è possibile raggiungere la casella di posta: {{error}}",
    messageNotFound: "Nessun messaggio con quello UID nella casella di posta",
    attachmentNotFound:
      "Nessun allegato con questo ID parte in questo messaggio",
    attachmentNotPdf: "L’allegato selezionato non è un file PDF valido.",
    attachmentTooLarge: "L’allegato selezionato supera i 2 MB.",
    reportFailed: "Non poteva comporre il rapporto: {{error}}",
  },
};
