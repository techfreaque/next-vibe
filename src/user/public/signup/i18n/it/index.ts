import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  bounceSync: {
    action:
      "Controlla le notifiche di rifiuto prima di inviare di nuovo le email. Se la rete di invio è bloccata, risolvi prima il blocco.",
    openInbox: "Apri la posta in arrivo della piattaforma",
    alertSubject: "{{provider}} rifiuta i nostri messaggi",
    alertBody:
      "{{provider}} ha rifiutato i messaggi per {{count}} destinatari distinti in questo gruppo. Motivo SMTP: {{reason}}.",
    alertBlocklisted: "{{code}} (IP o rete del mittente in lista di blocco)",
    alertPolicy: "{{code}} (regole del gestore del destinatario)",
    title: "Rilevamento delle email di registrazione non recapitate",
    description:
      "Cerca nella casella di sistema gli avvisi di mancata consegna delle email di conferma dell’iscrizione.",
    marked: "Aggiornamento delle iscrizioni",
    result: "Aggiornamento delle iscrizioni: {{count}}",
    productionOnly:
      "La sincronizzazione delle consegne di registrazione viene eseguita solo in produzione.",
    mailboxUnavailable:
      "Impossibile controllare la casella di sistema per le email di registrazione non consegnate.",
  },
  events: {
    started: "Registrazione iniziata",
    emailSent: "Email di conferma inviata",
    sendFailed: "Invio dell'email non riuscito",
    bounced: "Email di conferma respinta",
    expired: "Conferma scaduta",
    confirmed: "Email confermata",
    reminderSent: "Promemoria inviato",
  },
  reminder: {
    subject: "Conferma il tuo account e assicurati i crediti gratuiti mensili",
    hint: "Ti sei già registrato su {{appName}}. Manca solo la conferma del tuo indirizzo email. Il tuo account gratuito ti dà {{credits}} crediti gratuiti ogni mese, senza carta di credito e senza abbonamento.",
    button: "Attiva l’account gratuito",
    ignore:
      "Non hai richiesto la registrazione? Puoi ignorare questa email. Senza la tua conferma nessun account viene attivato.",
    validity:
      "Il codice e il link sono validi per {{hours}} ore. Quelli della nostra prima email non funzionano più.",
  },
  confirmation: {
    linkSent:
      "Ti abbiamo inviato una nuova email di conferma. Apri il link nel messaggio per accedere.",
    bouncedTitle: "Non siamo riusciti a consegnare l’email di conferma",
    changeAddress: "Cambia indirizzo email",
    description:
      "Completa la registrazione con il codice o il link ricevuto via email.",
    title: "Controlla la posta",
    sent: "Inserisci il codice inviato a {{email}}. Scade tra 30 minuti.",
    code: "Codice a 6 cifre",
    confirm: "Conferma e accedi",
    change: "Indirizzo sbagliato? Cambialo",
    resend: "Invia di nuovo il codice",
    countdown: "Puoi riprovare tra {{seconds}} s",
    microsoftDelay:
      "Outlook e Hotmail stanno consegnando le nostre email in ritardo. Il codice può tardare. Controlla la cartella spam oppure usa un altro indirizzo. Un nuovo codice annulla il precedente.",
    save: "Invia a questo indirizzo",
    cancel: "Annulla",
    email: "Indirizzo email",
    hint: "Per completare la registrazione, conferma il tuo indirizzo email. Inserisci il codice qui sotto nella pagina di registrazione oppure usa il pulsante.",
    codeLabel: "Il tuo codice di conferma:",
    validity: "Il codice e il link sono validi per {{minutes}} minuti.",
    ignore: "Non hai richiesto la registrazione? Puoi ignorare questa email.",
    greeting: "Ciao {{name}},",
    greetingPlain: "Ciao,",
    bounce:
      "Non siamo riusciti a consegnare l’email di conferma a {{email}}. Controlla l’indirizzo o usane un altro.",
    bouncePolicy:
      "Il tuo gestore di posta ha rifiutato il nostro messaggio. Prova con un altro indirizzo.",
    bounceMailboxMissing:
      "Il tuo provider ci segnala che {{email}} non esiste. Controlla l’indirizzo o usane un altro.",
    bounceMailboxFull:
      "La casella di {{email}} è piena. Usa un altro indirizzo per ricevere un nuovo codice.",
    invalid:
      "Il codice o il link non è valido oppure è scaduto. Richiedi un nuovo codice.",
    heldTitle: "I tuoi dati sono salvati",
    held: "Stanno arrivando molte registrazioni insieme e non possiamo ancora inviarti il codice. Potrai chiederlo qui tra circa {{minutes}} min, senza riscrivere nulla.",
    heldReady: "Ora possiamo inviare il codice a {{email}}.",
    sendCode: "Invia il codice",
    cooldown: "Troppe richieste. Aspetta prima di chiedere un altro codice.",
    mailServiceFull:
      "Al momento non possiamo inviare altri codici agli indirizzi {{domain}}. Registrati con un indirizzo Gmail o Outlook, oppure riprova tra un’ora.",
    domain: "Questo dominio non può ricevere email. Controlla l’indirizzo.",
    sendFailed:
      "Non siamo riusciti a inviare l’email a {{email}}. Controlla l’indirizzo o riprova.",
    doneDeferred:
      "Hai effettuato l’accesso. Potrai verificare l’indirizzo email più avanti.",
    done: "Email confermata. Hai effettuato l’accesso.",
    newsletter:
      "Con la conferma attivi anche l’iscrizione alla newsletter che hai richiesto.",
    link: "Conferma la mia email",
    pendingId: "Riferimento della registrazione",
    token: "Token del link di conferma email",
    callback: "Percorso di ritorno",
    suggestion: "Intendevi {{email}}?",
    expired:
      "La sessione di registrazione è scaduta. Ricomincia per ricevere un nuovo codice.",
    retry: "Ricomincia la registrazione",
    subject: "{{code}} è il tuo codice {{appName}}",
    wrongCode: "Codice errato. Usa il codice dell’email più recente e riprova.",
    staleLink:
      "Questo link viene da un’email precedente. Apri la più recente o inserisci il suo codice.",
    alreadyConfirmed: "Questa email è già confermata. Accedi per continuare.",
    login: "Accedi",
  },
  category: "Utenti",

  _components: {
    passwordStrength: {
      label: "Robustezza della password",
      weak: "Debole",
      fair: "Discreta",
      good: "Buona",
      strong: "Forte",
      requirement: {
        minLength: {
          icon: "✗",
          text: "Almeno 8 caratteri",
        },
        uppercase: {
          icon: "✗",
          text: "Almeno una lettera maiuscola",
        },
        lowercase: {
          icon: "✗",
          text: "Almeno una lettera minuscola",
        },
        number: {
          icon: "✗",
          text: "Almeno un numero",
        },
        special: {
          icon: "!",
          text: "Carattere speciale (opzionale, migliora la forza)",
        },
      },
    },
    post: {
      title: "_componenti",
      description: "_componenti endpoint",
      form: {
        title: "Configurazione _components",
        description: "Configurare _parametri dei componenti",
      },
      response: {
        title: "Risposta",
        description: "_componenti dati di risposta",
      },
      errors: {
        unauthorized: {
          title: "Autenticazione richiesta",
          description: "Accedi per continuare",
        },
        validation: {
          title: "Errore di convalida",
          description: "Parametri della richiesta non validi",
        },
        server: {
          title: "Errore del server",
          description: "Si è verificato un errore interno del server",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore sconosciuto",
        },
        network: {
          title: "Errore di rete",
          description: "Si è verificato un errore di rete",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Accesso non consentito",
        },
        notFound: {
          title: "Non trovato",
          description: "Risorsa non trovata",
        },
        conflict: {
          title: "Conflitto",
          description: "I dati sono in conflitto",
        },
      },
      success: {
        title: "Operazione riuscita",
        description: "Operazione completata",
      },
    },
  },
  title: "Registrazione utente",
  titleShort: "Registrati",
  description: "Endpoint di registrazione utente",
  tag: "Autenticazione",
  form: {
    title: "Crea il tuo account",
    description: "Tutti i modelli. Le tue regole. Inizi gratis.",
    privacy:
      "Email solo per l'accesso. Niente telefono, niente carta, nessun tracker di terze parti.",
  },
  actions: {
    submit: "Invia il codice di conferma",
    submitting: "Invio del codice…",
  },
  fields: {
    privateName: {
      label: "Nome privato",
      description: "Come ti chiama l'IA. Non lo vede nessun altro.",
      placeholder: "es. Alex",
      validation: {
        required: "Il nome privato è obbligatorio",
        minLength: "Il nome deve avere almeno 2 caratteri",
        maxLength: "Il nome deve avere meno di 100 caratteri",
      },
    },
    publicName: {
      label: "Nome pubblico",
      description: "Visibile nelle chat condivise e nei forum.",
      placeholder: "es. alex_crea",
      validation: {
        required: "Il nome pubblico è obbligatorio",
        minLength: "Il nome pubblico deve avere almeno 2 caratteri",
        maxLength: "Il nome pubblico deve avere meno di 100 caratteri",
      },
    },
    email: {
      label: "Email",
      description: "Solo per l'accesso. Mai condivisa.",
      placeholder: "tu@esempio.it",
      help: "Sarà la tua email di accesso e il tuo contatto principale",
      validation: {
        required: "L'email è obbligatoria",
        invalid: "Inserisci un indirizzo email valido",
      },
    },
    password: {
      label: "Password",
      description:
        "Almeno 8 caratteri, con maiuscola, minuscola e un numero. Conservala bene: sta arrivando la crittografia end-to-end, e da quel momento un reset cancellerà la tua cronologia.",
      placeholder: "Crea una password",
      validation: {
        required: "La password è obbligatoria",
        minLength: "La password deve avere almeno 8 caratteri",
        complexity:
          "La password deve contenere maiuscole, minuscole e un numero",
      },
    },
    confirmPassword: {
      label: "Conferma la password",
      validation: {
        required: "Conferma la tua password",
        minLength: "La password deve avere almeno 8 caratteri",
        mismatch: "Le password non coincidono",
      },
    },
    subscribeToNewsletter: {
      label: "Iscriviti alla newsletter e verifica se puoi ricevere il bonus",
      description:
        "Gli iscritti idonei possono ricevere {{credits}} crediti extra al mese. Conferma l’indirizzo email per completare l’iscrizione.",
      checkboxLabel:
        "Iscriviti alla newsletter e verifica se puoi ricevere il bonus",
      hint: "Nuovi modelli e novità ogni qualche settimana. Puoi disiscriverti quando vuoi.",
      tooltip:
        "Gli iscritti idonei possono ricevere {{credits}} crediti extra al mese. Conferma l’indirizzo email per completare l’iscrizione.",
    },
    acceptTerms: {
      label: "Accetto le condizioni d’uso e confermo di avere almeno 13 anni.",
      description:
        "Accetto le condizioni d’uso e confermo di avere almeno 13 anni.",
      termsLink: "condizioni d’uso",
      conditionsLink: "l’informativa sulla privacy",
      descriptionPrefix: "Leggi le",
      descriptionAnd: "e consulta",
      descriptionSuffix: ".",
      validation: {
        required:
          "Per continuare, accetta le condizioni d’uso e conferma di avere almeno 13 anni.",
      },
    },
    referralCode: {
      label: "Codice invito (facoltativo)",
      description:
        "Hai ricevuto il codice da un amico? Riceverà un premio quando ti abboni.",
      placeholder: "Inserisci il codice",
      labelPrefilled: "Codice invito",
      subscriptionBonus:
        "+{{credits}} crediti bonus con il tuo primo abbonamento.",
      descriptionPrefilled:
        "Chi ti ha invitato riceve un premio quando crei il tuo account.",
      validation: {
        invalid:
          "Il codice invito non esiste o non è più attivo. Correggilo o lascia il campo vuoto.",
      },
    },
    supportedSkillId: {
      label: "Sostieni un creator",
      description:
        "Con la tua registrazione, chi ha creato questa skill riceve un bonus del {{skillBonus}} sui tuoi abbonamenti.",
      selectorTitle: "Sostieni un creator",
      selectorDescription:
        "Hai aggiunto ai preferiti alcune skill di creator indipendenti. Scegli chi sostenere: riceverà il {{skillBonus}} in più sui tuoi abbonamenti. Puoi cambiare scelta quando vuoi.",
      selectorNone: "Nessuno (salta)",
    },
    localFavorites: {
      label: "Preferiti locali",
    },
  },

  footer: {
    alreadyHaveAccount: "Hai già un account? Accedi",
  },
  errors: {
    title: "Errore di registrazione",
    validation: {
      title: "Errore di convalida",
      description: "Controlla i dati inseriti e riprova",
    },
    unauthorized: {
      title: "Autenticazione richiesta",
      description: "Accedi per continuare",
    },
    server: {
      title: "Errore del server",
      description: "Si è verificato un errore interno del server",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore imprevisto",
    },
    conflict: {
      title: "Account già esistente",
      description: "Esiste già un account con questa email",
      detail: "Esiste già un account con questa email. Accedi.",
    },
    disposableEmail: {
      title: "Serve un indirizzo email permanente",
      detail:
        "Non puoi registrarti con un indirizzo temporaneo. Usa un indirizzo email permanente.",
    },
    userNotFound: "Nessun account trovato per {{email}}",
    forbidden: {
      title: "Accesso negato",
      description: "Accesso negato",
    },
    network: {
      title: "Errore di rete",
      description: "Si è verificato un errore di rete",
    },
    notFound: {
      title: "Non trovato",
      description: "Risorsa non trovata",
    },
    unsaved: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate",
    },
    autoLoginFailed:
      "L’account è stato creato, ma l’accesso automatico non è riuscito. Accedi con la nuova password.",
    internal: {
      title: "Registrazione non riuscita per {{email}}: {{error}}",
      description: "Si è verificato un errore interno",
    },
  },
  emailCheck: {
    title: "Verifica disponibilità email",
    description: "Controlla se l'email è disponibile per la registrazione",
    tag: "Controllo email",
    fields: {
      email: {
        label: "Indirizzo email",
        description: "E-mail da controllare",
        placeholder: "Inserisci l'indirizzo email",
        validation: {
          invalid: "Formato e-mail non valido",
        },
      },
    },
    response: {
      title: "Esito della verifica email",
      description: "Risultato del controllo di disponibilità dell'email",
      available: "E-mail disponibile",
      message: "Messaggio di disponibilità",
    },
    errors: {
      validation: {
        title: "E-mail non valida",
        description: "Inserisci un indirizzo email valido",
      },
      internal: {
        title: "Impossibile verificare {{email}}: {{error}}",
        description: "Errore durante il controllo di disponibilità dell'email",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      conflict: {
        title: "Indirizzo email già in uso",
        description: "Questa e-mail è già registrata",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non hai il permesso di controllare questa email",
      },
      network: {
        title: "Errore di rete",
        description: "Errore di rete durante la verifica dell'email",
      },
      notFound: {
        title: "Servizio non trovato",
        description: "Il servizio di email check non è disponibile",
      },
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Autenticazione necessaria per controllare e-mail",
      },
      unsaved: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Verifica dell’indirizzo completata",
      description: "Disponibilità dell'email verificata",
    },
  },
  post: {
    title: "Registrazione",
    description: "Endpoint di registrazione",
    form: {
      title: "Configurazione di registrazione",
      description: "Configurare i parametri di registrazione",
    },
    response: {
      title: "Risposta",
      description: "Dati di risposta all'iscrizione",
      success: "Registrazione completata",
      message: "Messaggio di stato",
      userId: "ID utente",
      nextSteps: "Prossimi passi",
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      validation: {
        title: "Errore di convalida",
        description: "Parametri della richiesta non validi",
      },
      server: {
        title: "Errore del server",
        description: "Si è verificato un errore interno del server",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore sconosciuto",
      },
      network: {
        title: "Errore di rete",
        description: "Si è verificato un errore di rete",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Accesso non consentito",
      },
      notFound: {
        title: "Non trovato",
        description: "Risorsa non trovata",
      },
      conflict: {
        title: "Conflitto",
        description: "I dati sono in conflitto",
      },
      unsaved: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Operazione completata",
      processing: "Registrazione elaborata con successo",
    },
  },
  response: {
    title: "Risposta",
    description: "Dati di risposta all'iscrizione",
    success: "Registrazione completata",
    message: "Messaggio di stato",
    user: {
      id: "ID utente",
      email: "Indirizzo email",
      firstName: "Nome",
      lastName: "Cognome",
      privateName: "Nome privato",
      publicName: "Nome pubblico",
      imageUrl: "URL dell'immagine del profilo",
      verificationRequired: "Verifica richiesta",
    },
    verificationInfo: {
      title: "Verifica email",
      description: "Dettagli sul processo di verifica e-mail",
      emailSent: "Email inviata",
      expiresAt: "Verifica valida fino al",
      checkSpamFolder: "Controlla anche la cartella spam",
    },
    nextSteps: "Prossimi passi",
  },
  success: {
    title: "Controlla la posta",
    description: "Inserisci il codice ricevuto via email.",
  },
  email: {
    subject:
      "Il tuo account gratuito {{appName}} è attivo. Chiedi all’IA che non si tira indietro.",
    previewText:
      "Ciao {{privateName}}, il tuo account è pronto. Modelli senza censura, open source, più Claude, GPT, Gemini e DeepSeek ({{modelCount}} in totale). Gratis, senza carta.",
    headline: "Il tuo account gratuito è attivo. Niente prediche.",
    greeting: "Ciao {{privateName}},",
    intro:
      "Domande scomode, opinioni controverse, temi tabù che in pubblico nessuno nomina: su {{appName}} decidi tu di cosa parlare. Scegli tra modelli senza censura, open source, più Claude, GPT, Gemini e DeepSeek in un solo account.",
    models: {
      title: "{{modelCount}} modelli di IA in tre categorie",
      selection: "Una selezione dei modelli disponibili:",
      uncensoredDesc:
        "Modelli che rispondono alle domande delicate invece di eluderle.",
      openDesc: "Modelli con pesi pubblicamente disponibili.",
      mainstreamDesc: "Modelli di fornitori noti.",
      mainstream: "Mainstream",
      open: "Open source",
      uncensored: "Senza censura",
    },
    free: {
      title: "Cosa ti offre l’account gratuito:",
      credits:
        "Fino a {{freeCreditsSignedIn}} crediti gratuiti al mese con un account verificato, o fino a {{freeCreditsMax}} con il bonus della newsletter.",
      allModels: "Accesso a tutti i {{modelCount}} modelli di IA",
      uncensored:
        "Modelli di IA senza censura per discussioni critiche, domande controverse e temi tabù",
      chatModes:
        "Quattro modalità di chat: Privata, Incognito, Condivisa e Pubblica",
      noCard: "Nessuna carta di credito per l’uso gratuito",
    },
    newsletter: {
      joinedWithBonus:
        "Ricevi la newsletter: {{newsletterBonus}} crediti extra al mese finché mantieni l’iscrizione.",
      joined: "Ricevi la newsletter che hai scelto durante la registrazione.",
      leave: "Disiscriviti",
    },
    verify: {
      note: "Apri il link che ti abbiamo inviato e controlla i crediti disponibili.",
      cta: "Conferma la mia email",
    },
    ctaButton: "Inizia a chattare",
    upgrade: {
      title: "Più crediti per usare l’IA",
      desc: "Gli abbonamenti partono da {{subscriptionPrice}} al mese per {{subscriptionCredits}} crediti. Da abbonato puoi aggiungere pacchetti di crediti che non scadono mai.",
      cta: "Vedi gli abbonamenti",
    },
    signoff: "Buone chat,\nIl team di {{appName}}",
    psTitle: "Le tue conversazioni in modalità incognito",
    ps: "In modalità incognito le tue conversazioni restano solo sul tuo dispositivo. Non le salviamo sui nostri server (i media generati vengono conservati temporaneamente per motivi tecnici). Per rispondere, i tuoi messaggi arrivano comunque al modello di IA scelto e al suo fornitore.",
  },
  emailTemplates: {
    welcome: {
      name: "Email di benvenuto",
      description:
        "Email di benvenuto inviata agli utenti dopo la registrazione di successo",
      category: "Autenticazione",
      preview: {
        privateName: {
          label: "Nome privato",
          description: "Il nome privato dell'utente",
        },
        userId: {
          label: "ID utente",
          description: "L'identificatore unico dell'utente",
        },
        leadId: {
          label: "ID del contatto",
          description: "L'identificatore di contatto dell'utente",
        },
      },
    },
  },
};
