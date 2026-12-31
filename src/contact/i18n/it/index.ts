/**
 * Contact API translations (English)
 */

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  attachments: {
    label: "Allegati",
    description:
      "Negli strumenti, indica i percorsi o i riferimenti ai file salvati (@path).",
  },
  title: "Parla con una persona",
  titleShort: "Contattaci",
  description:
    "Qualcosa non funziona o vuoi parlare con una persona? Scrivi al nostro team di assistenza.",
  category: "Sistema",
  summary:
    "Invia i moduli di contatto di processo con il tracciamento del piombo",
  tags: {
    contactForm: "Modulo",
    contactUs: "Contattaci",
    contactSubmission: "Contattare la sottomissione",
    helpSupport: "Aiuto &amp; Supporto",
  },

  form: {
    label: "Contattaci",
    description: "Invia un messaggio al nostro team di assistenza.",
    fields: {
      name: {
        label: "Il tuo nome",
        description:
          "Nome della persona che scrive all'assistenza. Minimo 2 caratteri.",
        placeholder: "John Doe",
      },
      email: {
        label: "Indirizzo email (facoltativo)",
        description:
          "Lascia il tuo indirizzo email se vuoi una risposta. Senza, non potremo risponderti.",
        placeholder: "john.doe@example.com",
      },
      company: {
        label: "Società",
        description:
          "Società facoltativa o nome dell'organizzazione associata con l'inchiesta.",
        placeholder: "Corda d'acme",
      },
      subject: {
        label: "Oggetto",
        description:
          "Scegli l'argomento più vicino alla tua richiesta. I dettagli vanno nel messaggio.",
        placeholder: "Scegli un argomento",
      },
      message: {
        label: "Messaggio",
        description:
          "Cosa deve sapere il nostro team di assistenza: cosa è successo e di cosa hai bisogno. Minimo 10 caratteri.",
        placeholder: "Cosa ti serve? Bastano poche righe.",
      },
      priority: {
        label: "Priorità",
        description:
          "Livello di urgenza della richiesta. Le richieste alte o urgenti ricevono risposta prima.",
        placeholder: "Seleziona il livello di priorità",
      },
      leadId: {
        label: "ID del contatto",
        description: "ID interno di tracciamento del contatto (automatico)",
        placeholder: "lead_123",
      },
      threadId: {
        label: "Conversazione",
        description:
          "Conversazione da allegare a questa richiesta (facoltativa)",
      },
      threadRootFolderId: {
        label: "Cartella della conversazione",
        description: "Cartella principale della conversazione allegata",
      },
      threadExport: {
        label: "Esportazione della conversazione",
        description:
          "Esportazione di una conversazione in incognito, caricata dal browser che la contiene",
      },
      shareThread: {
        label: "Condividi questa conversazione con l'assistenza",
        description:
          "Allega l'intera chat, così vediamo esattamente quello che hai visto tu.",
      },
    },
    submitButton: {
      label: "Invia messaggio",
      loadingText: "Invio in corso…",
    },
  },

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

  priority: {
    low: "Bassa",
    medium: "Media",
    high: "Alta",
    urgent: "Urgente",
  },

  status: {
    new: "Aperto",
    inProgress: "In corso",
    waitingForUser: "In attesa del cliente",
    resolved: "Risolto",
    closed: "Chiuso",
  },

  response: {
    successTicket:
      "L’assistenza ha ricevuto il tuo messaggio con il numero {{ticketRef}}. Trovi le risposte nella tua pagina di assistenza e via email.",
    label: "Contatto Risposta della sottomissione",
    description: "Aggiornamenti di stato per la presentazione dei contatti",
    success: "Il tuo messaggio è arrivato al nostro team di assistenza.",
    messageId: "Messaggio ID per il monitoraggio",
    status: "Stato attuale del contatto",
  },

  examples: {
    requests: {
      general: {
        title: "Richiesta di contatto generale",
        description:
          "Esempio di una presentazione generale del modulo di contatto",
      },
    },
    responses: {
      success: {
        title: "Submissione di successo",
        description: "Esempio di risposta del modulo di contatto di successo",
      },
    },
  },

  errors: {
    intakeRateLimited:
      "Hai inviato troppe richieste di contatto. Riprova tra {{seconds}} secondi.",
    createFailed: {
      title: "Invio del messaggio non riuscito",
      description:
        "Impossibile elaborare il modulo di contatto in questo momento. Riprova più tardi.",
    },
    repositoryCreateFailed:
      "Impossibile creare la richiesta di contatto: {{error}}",
    repositoryCreateFailedForEmail:
      "Impossibile creare la richiesta di contatto per {{email}}",
    repositoryCreateFailedWithDetails:
      "Impossibile creare la richiesta di contatto: {{error}}. {{details}}",
    repositoryCreateDetails:
      "Impossibile elaborare il modulo di contatto in questo momento. Riprova più tardi.",
    noContactReturned: "Nessun record di contatto restituito dopo la creazione",
    validation: {
      messageEmpty: "Scrivi un messaggio prima di inviare.",
      title: "Errore di convalida",
      description: "Controlla i dati inseriti e riprova",
      nameMinLength: "Il nome deve avere almeno 2 caratteri",
      emailInvalid: "Inserisci un indirizzo email valido",
      emailRequired: "Inserisci un indirizzo email così possiamo risponderti",
      subjectRequired: "L'oggetto è obbligatorio",
      messageMinLength: "Il messaggio deve avere almeno 10 caratteri",
      priorityInvalid: "Seleziona un livello di priorità valido",
      statusInvalid: "Valore di stato non valido",
    },
    network: {
      title: "Errore di rete",
      description:
        "Si è verificato un errore di rete durante l'elaborazione della richiesta",
    },
    unauthorized: {
      title: "Autenticazione richiesta",
      description: "Non sei autorizzato a eseguire questa azione",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Questa azione è vietata",
    },
    notFound: {
      title: "Non trovato",
      description: "La risorsa richiesta non è stata trovata",
    },
    serverError: {
      title: "Errore del server",
      description: "Si è verificato un errore del server interno",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore sconosciuto",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate",
    },
    conflict: {
      title: "Conflitto",
      description:
        "Si è verificato un conflitto durante l'elaborazione della richiesta",
    },
    email_generation_failed: "Impossibile generare l'email",
  },

  sms: {
    admin: {
      notification: "Nuova richiesta di contatto: {name} ({email}) - {subject}",
      phone: {
        missing:
          "Nessun numero di telefono di amministratore configurato per le notifiche di contatto",
      },
      send: {
        start:
          "Inviare la notifica di amministrazione SMS per la presentazione dei contatti",
        error: "Avviso di errore di invio di admin SMS per contatto",
      },
    },
    confirmation: {
      message: "{name}, grazie per il tuo messaggio! Ti risponderemo presto.",
      phone: {
        missing:
          "Nessun numero di telefono utente disponibile per la conferma del contatto SMS",
      },
      send: {
        start: "Inviare la conferma SMS al modulo di contatto",
        error: "Conferma di invio di errore SMS per contatto",
      },
    },
  },

  repository: {
    create: {
      start: "Modulo di contatto iniziale",
      success: "Modulo di contatto presentato con successo",
      error: "Creazione di errore modulo di contatto",
    },
    lead: {
      conversion: {
        start: "Avvio conversione contatto",
        error: "Errore durante la conversione del contatto",
      },
      provided: "ID contatto fornito per la richiesta",
    },
    seed: {
      create: {
        start: "Creazione dei semi di contatto",
        error: "Creazione di errori seme di contatto",
      },
    },
  },

  route: {
    sms: {
      admin: {
        failed:
          "Avviso di amministrazione SMS non riuscito per la presentazione dei contatti",
      },
      confirmation: {
        failed: "Conferma SMS non riuscito per la presentazione dei contatti",
      },
    },
  },

  seeds: {
    dev: {
      start: "Inizio dei semi di contatto per l'ambiente di sviluppo",
      submission: {
        created: "Contatto presentazione creato in semi di sviluppo",
        failed:
          "Non è riuscito a creare la presentazione dei contatti nei semi di sviluppo",
        error:
          "Creazione di errori di presentazione dei contatti nei semi di sviluppo",
      },
      complete: "Sementi di sviluppo del contatto completati",
      error: "Dati di sviluppo dei contatti per la verifica degli errori",
    },
    test: {
      start: "Semi di contatto per l'ambiente di prova",
      submission: {
        created: "Invio di contatto creato in semi di prova",
        failed:
          "Non è riuscito a creare la presentazione dei contatti nei semi di prova",
      },
      error: "Dati di test di contatto per la verifica degli errori",
    },
    prod: {
      start: "Semi di contatto per ambiente di produzione",
      ready: "Ambiente di produzione di contatto pronto",
      error: "Dati di produzione dei contatti di errore",
    },
  },

  threadAttachment: {
    privacy:
      "La conversazione condivisa la legge solo Thea, la nostra assistente di supporto, e solo per trovare il bug. Viene eliminata alla chiusura della tua richiesta, al più tardi dopo 30 giorni.",
    errors: {
      invalidUpload: "Impossibile leggere la conversazione allegata.",
      tooLarge: "La conversazione è troppo grande per essere allegata.",
      saveFailed: "Impossibile allegare la conversazione.",
      notFound:
        "A questa richiesta non è allegata nessuna conversazione, oppure è già stata eliminata.",
      corrupt: "La conversazione allegata è danneggiata e non si può aprire.",
      readFailed: "Impossibile caricare la conversazione allegata.",
      cleanupFailed:
        "Eliminazione delle conversazioni di supporto scadute non riuscita.",
    },
    get: {
      title: "Conversazione di supporto",
      titleShort: "Conversazione di supporto",
      description:
        "Apre la conversazione che un utente ha allegato a una richiesta di contatto: riepilogo, esportazione JSON e trascrizione leggibile.",
      contactId: {
        label: "ID richiesta",
        description:
          "ID della richiesta di contatto (indicato nella mail di supporto)",
      },
      response: {
        attachmentId: "ID allegato",
        threadId: "ID conversazione",
        rootFolderId: "Cartella",
        title: "Titolo",
        messageCount: "Messaggi",
        createdAt: "Allegata il",
        expiresAt: "Eliminata il",
        json: "Esportazione JSON",
        jsonFilename: "Nome del file JSON",
        markdown: "Trascrizione",
        markdownFilename: "Nome del file Markdown",
      },
      success: {
        title: "Conversazione caricata",
        description: "La conversazione allegata è pronta da leggere",
      },
    },
    cleanup: {
      title: "Elimina le conversazioni di supporto scadute",
      titleShort: "Pulizia conversazioni di supporto",
      description:
        "Elimina le conversazioni allegate alle richieste di contatto dopo 30 giorni o appena la richiesta è risolta o chiusa.",
      dryRun: {
        label: "Simulazione",
        description: "Conta soltanto cosa verrebbe eliminato",
      },
      deleted: "Eliminate",
      due: "Da eliminare",
      success: {
        title: "Pulizia completata",
        description:
          "Le conversazioni di supporto scadute sono state eliminate",
      },
      taskName: "Pulizia conversazioni di supporto",
      taskDescription:
        "Elimina le conversazioni allegate alle richieste di supporto alla chiusura del caso o dopo 30 giorni",
    },
    widget: {
      summary: "{{count}} messaggi · eliminata il {{expires}}",
      downloadJson: "Scarica JSON",
      downloadMarkdown: "Scarica Markdown",
      open: "Apri conversazione",
    },
  },

  noEmail: {
    warning: {
      title: "Manca l’indirizzo per la risposta",
      description:
        "Senza un indirizzo email possiamo leggere il messaggio, ma non risponderti. Puoi inviarlo comunque.",
      addEmail: "Aggiungi un’email",
      sendAnyway: "Invia comunque",
    },
  },

  success: {
    title: "Messaggio inviato",
    description: "Il tuo messaggio è arrivato al nostro team di assistenza.",
  },

  aiPrompt: {
    confirmBeforeSend:
      "Confermare sempre con l'utente prima di inviare un modulo di contatto per loro conto.",
    humanHelp:
      "Se l'utente sembra frustrato, sconvolto o bloccato - proattivamente offrono di collegarli con un umano sul nostro team di supporto tramite il modulo di contatto.",
    emailFallback:
      "Se l'utente è connesso, la loro email è già sul file - non hanno bisogno di fornire di nuovo.",
  },

  email: {
    // Legacy keys for existing email template compatibility
    partner: {
      greeting: "Ciao.",
      thankYou: "Grazie per averci contattato!",
      message: "Messaggio",
      additionalInfo:
        "Abbiamo ricevuto la Sua richiesta e Le risponderemo presto.",
      subject: "Modulo di contatto",
    },
    company: {
      contactDetails: "Dettagli di contatto",
      name: "Nome",
      email: "Email",
      company: "Società",
      contactSubject: "Oggetto",
      viewDetails: "Visualizza in Admin",
    },
    // User confirmation email
    user_confirmation: {
      title: "Abbiamo ricevuto la tua richiesta",
      subject: "{{tag}}Abbiamo ricevuto la tua richiesta di assistenza",
      previewText: "Appena c'è una risposta, ti scriviamo via mail.",
      greeting: "Ciao {{name}},",
      thankYou: "Grazie per aver scritto a {{appName}}!",
      confirmation:
        "Appena c'è una risposta, ti avvisiamo via mail a questo indirizzo. Per aggiungere dettagli, rispondi a questa mail.",
      overviewTitle: "La tua richiesta in breve",
      ticketLabel: "Numero del ticket",
      yourMessage: "Il tuo messaggio",
      subject_label: "Oggetto",
      message_label: "Messaggio",
      whatHappensNext: "Cosa succede adesso?",
      step1: "Leggiamo il tuo messaggio",
      step2: "La risposta arriva via mail a questo indirizzo",
      step3: "Vuoi aggiungere qualcosa? Rispondi a questa mail.",
      needUrgentHelp: "Ti serve aiuto subito?",
      urgentHelpInfo: "Nel centro assistenza trovi già molte risposte.",
      helpCenterButton: "Apri il centro assistenza",
      signoff:
        "Grazie per aver scelto {{appName}},\nIl team di assistenza di {{appName}}",
      footer: "Conferma automatica di {{appName}}",
    },
    // Admin notification email
    admin_notification: {
      ticket: "Ticket",
      openTicket: "Apri il ticket",
      reviewBeforeReply:
        "Leggi il messaggio prima di rispondere. Per richieste su contenuti per adulti, reclami sui contenuti o moderazione, prepara una bozza per Max.",
      title: "Nuovo messaggio dal modulo di contatto",
      subject: "Nuovo messaggio di {{name}}: {{subject}}",
      previewText: "Nuovo messaggio di {{name}} ({{email}})",
      message: "È arrivato un nuovo messaggio dal modulo di contatto.",
      contactDetails: "Dettagli di contatto",
      name: "Nome",
      email: "Email",
      noEmail: "Nessun indirizzo email indicato",
      userId: "ID utente",
      guest: "Ospite",
      locale: "Lingua e area geografica",
      page: "Pagina",
      pageUnavailable: "Pagina non disponibile",
      company: "Società",
      subject_label: "Oggetto",
      priority: "Priorità",
      message_label: "Messaggio",
      submittedAt: "Presentato a",
      leadInfo: "Informazioni sul contatto",
      leadId: "ID del contatto",
      status: "Stato",
      actionRequired: "Azione richiesta",
      actionInfo: "Leggi la richiesta e rispondi appena possibile.",
      viewInAdmin: "Apri il pannello di amministrazione",
      replyToContact: "Rispondi al mittente",
      footer: "Notifica automatica di {{appName}}",
      thread: {
        title: "Conversazione allegata",
        summary: "«{{title}}», {{count}} messaggi",
        threadId: "ID conversazione",
        attachmentId: "ID allegato",
        open: "Per aprirla:",
        retention:
          "Eliminata automaticamente il {{date}} o alla chiusura di questo caso.",
        failed:
          "L'utente ha condiviso una conversazione, ma non è stato possibile allegarla: {{error}}",
      },
    },
  },

  error: {
    general: {
      internal_server_error: "Si è verificato un errore interno del server",
    },
  },

  emailTemplates: {
    contactForm: {
      meta: {
        name: "Conferma di ricezione",
        description:
          "Conferma la ricezione del messaggio inviato tramite il modulo di contatto.",
        category: "contatto",
      },
      preview: {
        name: {
          label: "Nome del fornitore",
          description:
            "Nome completo della persona che presenta il modulo di contatto",
        },
        email: {
          label: "Email del mittente",
          description: "Indirizzo email di chi invia il modulo",
        },
        company: {
          label: "Nome della Società",
          description: "Nome dell'azienda facoltativo del mittente",
        },
        subject: {
          label: "Soggetto del messaggio",
          description: "Oggetto linea del messaggio di contatto",
        },
        priority: {
          label: "Livello di priorità",
          description: "Livello di urgenza dell'inchiesta",
        },
        message: {
          label: "Corpo del messaggio",
          description:
            "Il contenuto principale del messaggio dal modulo di contatto",
        },
        isForCompany: {
          label: "Invio all’azienda",
          description:
            "Indica se l’email è destinata all’azienda come notifica o al mittente come conferma",
        },
        userId: {
          label: "Utente ID",
          description: "utente opzionale ID per il monitoraggio",
        },
        leadId: {
          label: "ID del contatto",
          description: "Piombo opzionale ID per tracciamento CRM",
        },
      },
    },
    adminContact: {
      meta: {
        name: "Admin Contatto Notifica",
        description:
          "E-mail di notifica interna inviata agli amministratori quando viene presentato un nuovo modulo di contatto",
        category: "admin",
      },
      preview: {
        name: {
          label: "Nome del fornitore",
        },
        email: {
          label: "Email del mittente",
        },
        subject: {
          label: "Soggetto del messaggio",
        },
        priority: {
          label: "Livello di priorità",
        },
        message: {
          label: "Corpo del messaggio",
        },
        company: {
          label: "Nome della Società",
        },
        userId: {
          label: "Utente ID",
        },
        leadId: {
          label: "ID del contatto",
        },
      },
    },
  },
};
