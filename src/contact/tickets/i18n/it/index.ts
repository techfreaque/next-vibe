import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  attachments: {
    label: "Allegati",
    description:
      "Negli strumenti, indica i percorsi o i riferimenti ai file salvati (@path).",
  },
  replyProtection: {
    allowSecondReply: "Consenti una seconda risposta",
    secondReplyReason: "Motivo della seconda risposta",
  },
  tags: {
    supportTickets: "Ticket di assistenza",
    bugReports: "Segnalazioni di bug",
    featureRequests: "Richieste di funzionalità",
    supportQueue: "Coda di assistenza",
  },

  enums: {
    assignee: {
      me: "Assegnati a me",
      unassigned: "Non assegnati",
    },
    category: {
      bug: "Bug",
      featureRequest: "Richiesta di funzionalità",
      question: "Domanda",
      billing: "Fatturazione",
      other: "Altro",
    },
    author: {
      user: "Cliente",
      support: "Assistenza",
      note: "Nota interna",
    },
    replyKind: {
      reply: "Risposta al cliente",
      note: "Nota interna",
      userEmail: "Email del cliente",
    },
  },

  /** Contact status values, labelled in this scope too. */
  status: {
    new: "Aperto",
    inProgress: "In corso",
    waitingForUser: "In attesa del cliente",
    resolved: "Risolto",
    closed: "Chiuso",
  },
  /** Contact priority values, labelled in this scope too. */
  priority: {
    low: "Bassa",
    medium: "Media",
    high: "Alta",
    urgent: "Urgente",
  },
  /** Contact form subjects, labelled in this scope too. */
  subject: {
    helpSupport: "Aiuto e assistenza",
    generalInquiry: "Richiesta generale",
    technicalSupport: "Supporto tecnico",
    accountQuestion: "Domanda sull'account",
    billingQuestion: "Domanda di fatturazione",
    salesInquiry: "Richiesta commerciale",
    featureRequest: "Richiesta di funzionalità",
    bugReport: "Segnalazione di un errore",
    feedback: "Feedback",
    complaint: "Reclamo",
    partnership: "Partnership",
    investment: "Investimento",
    other: "Altro",
  },

  fields: {
    assignee: "Assegnato a",
    supportAgents: "Team di supporto",
    accessToken: {
      label: "Token di accesso",
      description:
        "Arriva dal link al ticket in una mail del supporto. Apre solo questo ticket, senza accesso.",
    },
    id: "ID",
    ticketId: {
      label: "Ticket",
      description:
        "Riferimento del ticket, ad esempio T-42, oppure l'ID del ticket.",
      placeholder: "T-42",
    },
    ticketRef: "Ticket",
    ticketUrl: "Link al ticket",
    title: "Titolo",
    category: "Categoria",
    status: "Stato",
    priority: "Priorità",
    subject: "Oggetto del modulo di contatto",
    messageCount: "Messaggi",
    lastMessagePreview: "Ultimo messaggio",
    lastMessageAuthor: "Ultimo da",
    lastActivityAt: "Ultima attività",
    createdAt: "Aperto il",
    authorType: "Da",
    authorName: "Nome",
    body: "Messaggio",
    emailDelivered: "Email consegnata",
    emailWaiting: "Email in attesa di invio",
    sourceMailbox: "Casella",
    requesterName: "Cliente",
    requesterEmail: "Email",
    isGuest: "Ospite",
    waitingOnSupport: "Da rispondere",
    userId: "ID utente",
    leadId: "ID del contatto",
    locale: "Lingua",
    page: "Inviato dalla pagina",
  },

  list: {
    title: "I miei ticket di assistenza",
    titleShort: "Ticket di assistenza",
    description:
      "Qui trovi le tue segnalazioni di errori, richieste di funzionalità e domande all’assistenza, con lo stato e l’ultima risposta. Puoi consultarle qui senza cercarle tra le email.",
    openCount: "Ticket aperti",
    status: {
      label: "Stato",
      description: "Mostra solo i ticket con questi stati.",
      placeholder: "Tutti gli stati",
    },
    success: {
      title: "Ticket caricati",
      description: "I tuoi ticket di assistenza sono aggiornati.",
    },
  },

  detail: {
    title: "Ticket di assistenza",
    titleShort: "Ticket",
    description:
      "Un tuo ticket con tutta la conversazione: i tuoi messaggi e tutte le risposte dell’assistenza.",
    success: {
      title: "Ticket caricato",
      description: "Ecco l'intera conversazione.",
    },
  },

  reply: {
    title: "Rispondere a un ticket di assistenza",
    titleShort: "Rispondi",
    description:
      "Aggiungi un messaggio a uno dei tuoi ticket. Se era risolto o chiuso, il ticket si riapre e l’assistenza riceve il messaggio. Un'IA lo invia solo se la persona lo chiede o accetta, mai su di lei o sui suoi contenuti e senza inventare nulla. Prima la persona legge tutto il testo e lo conferma.",
    message: {
      label: "Messaggio",
      description: "Quello che vuoi dire all’assistenza.",
      placeholder: "Scrivi la tua risposta…",
    },
    response: {
      success:
        "L’assistenza ha ricevuto il tuo messaggio nel ticket {{ticketRef}}.",
    },
    success: {
      title: "Messaggio inviato",
      description: "L’assistenza ha ricevuto il tuo messaggio.",
    },
  },

  resolve: {
    title: "Segnare un ticket di assistenza come risolto",
    titleShort: "Segna come risolto",
    description:
      "Conferma che il tuo ticket di assistenza è risolto. Puoi riaprirlo con un nuovo messaggio. Un'IA lo fa solo se la persona dice che è risolto o lo chiede.",
    response: {
      success:
        "Il ticket {{ticketRef}} è risolto. Scrivi un nuovo messaggio quando vuoi riaprirlo.",
    },
    success: {
      title: "Ticket risolto",
      description: "Bene che funzioni. Il ticket è chiuso come risolto.",
    },
  },

  autoResolve: {
    title: "Chiudere da soli i ticket senza risposta",
    titleShort: "Risoluzione automatica ticket",
    description:
      "Risolve i ticket senza risposta dopo il completamento di tutte le attività collegate.",
    dryRun: {
      label: "Prova a vuoto",
      description: "Conta solo i ticket da chiudere, senza modificare nulla.",
    },
    resolved: "Risolti",
    due: "Da chiudere",
    success: {
      title: "Controllo completato",
      description: "I ticket di assistenza idonei sono stati elaborati.",
    },
    taskName: "Ticket di assistenza: risoluzione automatica",
    taskDescription:
      "Risolve i ticket senza risposta dopo il completamento di tutte le attività collegate.",
  },

  feedback: {
    impactLabel: "Impatto della segnalazione",
    tasksLabel: "Attività collegate in Progetti",
    stateLabel: "Ricompensa per la segnalazione",
    grantedLabel: "Crediti assegnati",
    summaryLabel: "Modifica pubblicata",
    summaryHelp:
      "Descrivi la modifica nella lingua di chi ha aperto il ticket. La persona vedrà questo testo. Il premio viene accreditato solo dopo aver scritto questo testo.",
    tasksHelp:
      "Sostituisci i collegamenti con questi ID di attività. Invia un elenco vuoto per rimuoverli tutti.",
    topUpLabel: "Integrazione di crediti promessa",
    topUpHelp:
      "Mantieni l’impegno a versare la differenza rispetto alla ricompensa precedente.",
    legacyGrantLabel: "Ricompensa precedente per il feedback",
    legacyGrantHelp:
      "Collega una ricompensa precedente verificata e registrata senza un riferimento al ticket.",
    invalidTasks: "Una o più attività di Progetti non sono state trovate.",
    invalidLegacyGrant:
      "Questa transazione non corrisponde a una ricompensa valida per chi ha aperto il ticket.",
    impact: {
      criticalBug: "Bug critico (1.500)",
      bug: "Bug corretto (800)",
      feature: "Funzionalità rilasciata (400)",
      smallFix: "Piccolo ritocco all’interfaccia o al testo (200)",
      none: "Domanda, duplicato o problema noto (0)",
    },
    state: {
      unclassified: "Impatto da definire",
      noReward: "Nessuna ricompensa prevista",
      needsAccount: "Manca l’account di chi ha aperto il ticket",
      needsTasks: "Nessuna attività collegata",
      needsSummary: "Manca la modifica pubblicata",
      waiting: "In attesa del rilascio",
      legacyPaid: "Pagata secondo le regole precedenti",
      granted: "Crediti assegnati",
    },
    shipped: "La modifica per il tuo ticket «{{title}}» è disponibile.",
    credited: "+{{amount}} crediti per la tua segnalazione. Grazie!",
    save: "Salva i dati della segnalazione",
    linkTask: "Collega un’attività",
    unlinkTask: "Scollega «{{title}}»",
    unavailableTask: "Attività non disponibile",
    empty: "Nessuno",
  },

  notes: {
    feedbackNoAccount:
      "Il ticket non era associato a un account a cui assegnare i crediti.",
  },
  mailSync: {
    customer: "Email del cliente",
    reviewedMatches:
      "Corrispondenze verificate (un ticket e un Message-ID per riga)",
    title: "Archivia nei ticket le risposte dalle caselle",
    titleShort: "Sync mail dei ticket",
    description:
      "Apre ticket dalle email inviate all’indirizzo dell’assistenza e aggiunge le risposte dalle caselle del team. Cerca prima la conversazione email, poi un ticket aperto dello stesso mittente. Legge le email senza segnarle come lette.",
    dryRun: {
      label: "Prova a vuoto",
      description: "Mostra solo cosa verrebbe archiviato. Non cambia nulla.",
    },
    days: {
      label: "Giorni da rileggere",
      description:
        "Quanti giorni indietro si leggono le due cartelle. 2 nel giro normale, di più per recuperare ticket vecchi.",
    },
    mailboxes: "Caselle",
    listed: "Mail trovate",
    repliesFiled: "Risposte archiviate",
    answersFiled: "Repliche dei clienti archiviate",
    alreadyOnTicket: "Già nel ticket",
    unsubscribed: "Disiscritti da risposta",
    ticketRefs: "Ticket",
    failedMailboxes: "Caselle non raggiungibili",
    success: {
      title: "Caselle sincronizzate",
      description: "Ogni risposta al cliente è nel suo ticket.",
    },
    taskName: "Ticket di supporto: sincronizza le risposte dalle caselle",
    taskDescription:
      "Ogni 5 minuti: porta nei ticket le risposte inviate dalle caselle del supporto e le repliche dei clienti.",
    errors: {
      notConfigured:
        "Su questa istanza non è configurata una casella del supporto.",
      mailbox:
        "Impossibile leggere le caselle del supporto. Controlla il log degli errori.",
    },
  },
  mailIntake: {
    title: "Archivia nei ticket le risposte via mail",
    titleShort: "Mail dei ticket",
    description:
      "Legge le mail non lette nella casella del supporto con un riferimento ticket come [#T-42]. Se il mittente è il cliente del ticket, il nuovo testo entra nel ticket come suo messaggio, il ticket si riapre e la mail risulta letta. Le altre mail restano non lette. Gira ogni 5 minuti.",
    dryRun: {
      label: "Prova a vuoto",
      description: "Mostra solo cosa verrebbe archiviato. Non cambia nulla.",
    },
    limit: {
      label: "Mail per giro",
      description:
        "Quante delle mail dei ticket non lette più recenti legge ogni giro.",
    },
    scanned: "Mail lette",
    filed: "Archiviate nei ticket",
    skipped: "Lasciate non lette",
    ticketRefs: "Ticket",
    success: {
      title: "Casella controllata",
      description: "Le risposte dei clienti sono nei loro ticket.",
    },
    taskName: "Ticket di supporto: archivia risposte via mail",
    taskDescription:
      "Ogni 5 minuti: porta nei ticket le risposte dei clienti arrivate nella casella del supporto.",
    errors: {
      notConfigured:
        "Su questa istanza non è configurata una casella del supporto.",
      mailbox:
        "Impossibile leggere la casella del supporto. Controlla il log degli errori.",
    },
  },
  admin: {
    workflow: {
      byPerson: "Attesa per persona",
      byTicket: "Vedi le singole richieste",
      waitingPeople: "Persone in attesa di risposta: {{count}}",
      replyHistory: "Tempi di risposta passati",
      allFigures: "Mostra tutti i dati",
      more: "Altro",
      moreViews: "Altre viste",
      waitingNow: "Richieste in attesa di risposta: {{count}}",
      longestCurrentWait: "Attesa più lunga: {{duration}}",
      answerOldest: "Rispondi alla richiesta più vecchia",
      sendAndSolve: "Invia la risposta e segna come risolta",
      longestReplyTimes: "Attese più lunghe per la prima risposta",
      replyTimes: "Tempi di prima risposta",
      averageReplyTime: "Tempo medio fino alla prima risposta",
      replyTimeScope:
        "Tutte le richieste di assistenza aperte in questo periodo. Prime risposte conteggiate: {{count}}.",
      otherMessages: "Nota interna o email ricevuta",
      previousMessages: "Messaggi precedenti",
      requestDetails: "Dettagli della richiesta",
      sendAndWait: "Invia la risposta e attendi",
      nowWaiting: "Ora attendi la risposta del cliente.",
      currentStatus: "Stato attuale: {{status}}",
      shortMessage: "Scrivi almeno due caratteri.",
      reasonRequired: "Spiega perché devi rispondere di nuovo.",
      openRequest: "Apri la richiesta",
      updateSaved: "Modifica salvata.",
    },
    list: {
      waitingSince: "Tempo di attesa",
      title: "Coda di assistenza",
      titleShort: "Coda di assistenza",
      description:
        "Tutti i ticket arrivati dal modulo di contatto e dallo strumento di contatto dell'IA. Filtri per stato, categoria e priorità; ne apra uno per rispondere.",
      openTickets: "Richieste aperte",
      completedTickets: "Risolte o chiuse",
      countsByStatus: "Ticket per stato",
      summary:
        "{{open}} aperti · {{waiting}} in attesa del cliente · {{done}} chiusi",
      empty: "Nessun ticket corrisponde a questi filtri.",
      search: {
        label: "Cerca",
        description: "Nome, email, testo del messaggio o numero del ticket.",
        placeholder: "T-42, nome o testo…",
      },
      category: {
        label: "Categoria",
        description: "Mostra solo queste categorie.",
        placeholder: "Tutte le categorie",
      },
      priority: {
        label: "Priorità",
        description: "Mostra solo queste priorità.",
        placeholder: "Tutte le priorità",
      },
      assignee: {
        label: "Responsabile",
        description: "Mostra i ticket assegnati a te o a nessuno.",
        placeholder: "Chiunque",
      },
      presets: {
        mine: "I miei ticket",
        unassigned: "Non assegnati",
        needsReply: "Da rispondere",
        waiting: "In attesa del cliente",
        bugs: "Bug",
        features: "Richieste di funzionalità",
      },
      success: {
        title: "Coda caricata",
        description: "La coda di assistenza è aggiornata.",
      },
    },
    detail: {
      title: "Ticket di assistenza (vista assistenza)",
      titleShort: "Ticket",
      description:
        "Il ticket come lo vede l'assistenza: dati del cliente, l'intera conversazione e le note interne.",
      success: {
        title: "Ticket caricato",
        description: "Ecco conversazione e note.",
      },
    },
    update: {
      assignee: {
        description:
          "Admin del supporto responsabile del ticket. Vuoto toglie l'assegnazione. La prima risposta a un ticket non assegnato lo assegna a chi risponde.",
      },
      title: "Aggiornare un ticket di assistenza",
      titleShort: "Aggiorna ticket",
      description: "Cambia stato, priorità o categoria di un ticket.",
      status: {
        description: "Nuovo stato. Il cliente lo vede nel suo ticket.",
      },
      priority: {
        description: "Quanto è urgente per l'assistenza.",
      },
      category: {
        description:
          "Bug, richiesta di funzionalità, domanda, fatturazione o altro.",
      },
      success: {
        title: "Ticket aggiornato",
        description: "Modifica salvata.",
      },
    },
    reply: {
      title: "Rispondere a un ticket di assistenza (assistenza)",
      titleShort: "Rispondi",
      description:
        "Risponde al ticket di un cliente: la risposta resta nel ticket e gli arriva via email con il link. Usi il tipo 'nota' per una nota interna, oppure 'email del cliente' per archiviare un'email inviata dal cliente. L'email parte dalla casella del supporto, quindi la risposta del cliente torna al supporto. Il supporto risponde ai ticket con questo strumento.",
      body: {
        label: "Messaggio",
        description: "Risposta, nota o testo dell'email del cliente.",
        placeholder: "Scrivi la risposta…",
      },
      kind: {
        label: "Tipo",
        description:
          "La risposta va al cliente via email. La nota interna resta all'assistenza. Email del cliente archivia un'email che ha inviato.",
      },
      status: {
        label: "Stato dopo l'invio",
        description:
          "Se lo lascia vuoto: una risposta imposta 'in attesa del cliente', un'email del cliente archiviata riapre il ticket, una nota non cambia lo stato.",
      },
      response: {
        mailed:
          "Risposta salvata in {{ticketRef}} e inviata al cliente via email.",
        noAddress:
          "La tua risposta a {{ticketRef}} è stata salvata. Non è stata inviata alcuna email.",
        mailWaiting:
          "Risposta salvata in {{ticketRef}}, email non ancora inviata. La casella ha raggiunto il limite orario. L’email partirà da sola appena c’è posto.",
        mailFailed:
          "La risposta è stata salvata in {{ticketRef}}, ma l’email al cliente non è partita. Controlla il registro degli errori e inviala di nuovo.",
        note: "Nota interna salvata in {{ticketRef}}.",
        userEmail: "Email del cliente archiviata in {{ticketRef}}.",
      },
      success: {
        title: "Salvato nel ticket",
        description: "Il messaggio è nel ticket.",
      },
    },
  },

  staffNotifications: {
    title: "Notifiche al team di assistenza",
    queued: "In coda",
    claimed: "Invio in corso",
    accepted: "Accettata dal server di posta",
    deferred: "Nuovo tentativo programmato",
    unknown: "Accettazione SMTP sconosciuta · in attesa di verifica",
    failed: "Rifiutata da SMTP",
    skipped: "Notifica saltata",
    legacy: "Nessun dato storico sulla notifica",
    downstreamFailure: "Recapito successivo non riuscito",
    downstreamDelay: "Recapito successivo in ritardo",
  },
  widget: {
    customerAccount: "Account cliente",
    noPlan: "Nessun piano attivo",
    noEarlierTickets: "Nessun ticket precedente",
    exportConversation: "Scarica la conversazione con il cliente",
    attachedChat: "Conversazione allegata (condivisa dall’utente)",
    attachedChatFiles: "Allegati",
    customerSupportActivity: "Richieste di assistenza",
    unassigned: "Nessuno",
    assigneeMe: "{{name}} (io)",
    loading: "Caricamento del ticket…",
    you: "Tu",
    supportBy: "Assistenza · {{name}}",
    noteBy: "Nota interna · {{name}}",
    waitingForYou: "In attesa della tua risposta",
    waitingHint:
      "L’assistenza ha risposto. Se il problema non è risolto, rispondi qui sotto per riaprire il ticket.",
    markSolved: "È risolto",
    autoResolveHint:
      "Se tutte le attività collegate sono complete, il ticket può essere risolto dopo {{days}} giorni senza risposta.",
    backToList: "Tutti i ticket",
    openedOn: "Aperto il {{date}}",
    send: "Invia",
    sending: "Invio…",
    save: "Salva",
    saving: "Salvataggio…",
    replyHint: "L’assistenza vede subito la tua risposta.",
    reopenHint: "Questo ticket è chiuso. Se rispondi, si riapre.",
    filters: {
      all: "Tutti",
      open: "Aperti",
      waiting: "In attesa di una tua risposta",
      done: "Chiusi",
    },
    newTicket: "Nuovo ticket",
    emptyTitle: "Ancora nessun ticket di assistenza",
    emptyHint:
      "Qui trovi le segnalazioni di errori, le richieste di funzionalità e le domande che invii all’assistenza, con tutte le risposte.",
    openTicket: "Apri il ticket {{ticketRef}}",
    guest: "Ospite",
    noEmail: "Nessuna email indicata",
    noPriority: "Nessuna priorità",
    account: "Account",
    requester: "Cliente",
    triage: "Smistamento",
    mailDelivered: "Inviata al cliente via email",
    mailWaiting: "Non ancora inviata, partirà da sola",
    mailFailed: "Email al cliente non riuscita",
    sentByMail: "Inviata via mail da {{mailbox}}",
    receivedByMail: "Ricevuta via mail su {{mailbox}}",
    composer: {
      reply: {
        placeholder: "Rispondi al cliente…",
        send: "Invia risposta",
        hint: "Va a {{email}} e resta nel ticket.",
        noEmail: "Manca l’indirizzo email. La tua risposta sarà salvata qui.",
      },
      note: {
        placeholder: "Nota per il team di assistenza…",
        send: "Salva nota",
      },
      userEmail: {
        placeholder: "Incolli l'email del cliente…",
        send: "Archivia email del cliente",
      },
    },
  },

  email: {
    reply: {
      subject: "{{tag}} Re: {{title}}",
      title: "Risposta alla sua richiesta di assistenza ({{ticketRef}})",
      notice: "L’assistenza ha risposto alla Sua richiesta.",
      previewText: "Nuova risposta su: {{title}}",
      cta: "Veda la risposta dell'assistenza",
      credited:
        "Per la Sua segnalazione nel ticket {{ticketRef}} abbiamo accreditato sul Suo conto +{{amount}} crediti in data {{date}}.",
      answerHint:
        "Ha altre domande? Risponda a questa email o dalla pagina del ticket. Il numero {{ticketRef}} resta nell'oggetto, così la sua risposta arriva al ticket giusto.",
    },
    userMessage: {
      subject: "{{tag}} Nuovo messaggio da {{name}}: {{title}}",
      title: "Nuovo messaggio nel ticket {{ticketRef}}",
      previewText: "{{name}} ha scritto nel suo ticket",
      intro:
        "{{name}} ha aggiunto un messaggio al ticket {{ticketRef}} ({{title}}):",
      cta: "Apri il ticket",
    },
  },

  emailTemplates: {
    category: "Ticket di assistenza",
    reply: {
      name: "Risposta a un ticket di assistenza",
      description:
        "La risposta dell'assistenza a un cliente, con il link al ticket e il numero del ticket nell'oggetto.",
    },
    userMessage: {
      name: "Ticket di assistenza: nuovo messaggio del cliente",
      description:
        "Avvisa l'assistenza che un cliente ha aggiunto un messaggio al suo ticket.",
    },
  },

  errors: {
    assigneeNotSupport:
      "Solo un admin del supporto può essere responsabile di un ticket.",
    ticketNotFound: "Nessun ticket {{ticketId}} trovato per questo account.",
    noSuchTicket:
      "Il ticket {{ticketId}} non esiste. Il più recente è {{newest}}.",
    attachmentNotForTools:
      "Gli strumenti non possono aprire i file di un ticket. Apri il ticket {{ticketId}} nel browser per scaricarli.",
    attachmentNotFound: "Il ticket {{ticketId}} non contiene questo file.",
    ticketNotFoundStaff:
      "Il ticket {{ticketId}} non appartiene a questo account. Lo staff apre qualsiasi ticket con support-ticket-admin.",
    database: "Impossibile leggere o salvare il ticket: {{error}}",
    messageNotSaved: "Il messaggio non è stato salvato. Riprova.",
    nothingToUpdate: "Indica quale stato, priorità o categoria vuoi cambiare.",
    validation: {
      title: "Controlla i dati",
      description: "Alcuni campi mancano o non sono validi.",
    },
    network: {
      title: "Problema di connessione",
      description: "La richiesta non è arrivata al server. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per vedere i tuoi ticket di assistenza.",
    },
    forbidden: {
      title: "Non consentito",
      description: "Con il tuo account non puoi aprire questa pagina.",
    },
    notFound: {
      title: "Ticket non trovato",
      description: "Questo ticket non esiste o appartiene a un'altra persona.",
    },
    serverError: {
      title: "Errore del server",
      description:
        "C’è stato un problema da parte nostra. Riprova tra un minuto.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Qualcosa è andato storto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Prima invia o scarta il messaggio.",
    },
    conflict: {
      title: "Il ticket è cambiato",
      description:
        "Qualcuno ha appena aggiornato questo ticket. Ricarica la pagina e riprova.",
    },
  },
};
