import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Ciclo di vita",
  enums: {
    journey: {
      unpaidSignup: "Iscrizione senza pagamento",
      firstChat: "Registrato, mai chattato",
      outOfCredits: "Crediti gratuiti utilizzati",
      whatsNew: "Tranquillo per 7 giorni",
      winBack: "Silenzio per 30 giorni",
      customerCheckin: "Abbonato attivo: feedback",
      lapsedWinback: "Ha già pagato, 14 giorni fermo",
      newsletterInvite: "Newsletter, nessun conto",
    },
    enrollmentStatus: {
      active: "Attivo",
      completed: "Completo",
      exited: "Esercizio",
    },
    exitReason: {
      goalMet: "Incontro di gol",
      unsubscribed: "Iscrizione annullata",
      suppressed: "Suppresse",
      ineligible: "Non più ammissibili",
      sendFailed: "Invia fallo",
    },
    sendStatus: {
      pending: "Finanziamenti",
      sent: "Inviato",
    },
    template: {
      signupDay7: "Chiedi una risposta più precisa",
      signupDay3: "Stessa domanda, altro modello",
      signupDay1: "Fai una domanda senza censura",
      firstChatPrompts: "Prima chat: tre suggerimenti",
      firstChatSkills: "Prima chat: un messaggio pungente",
      outOfCredits: "Fuori dai crediti: piani",
      whatsNew: "Cosa c'è di nuovo",
      winBack: "Win-back: ultima email",
      paymentFailed: "Pagamento non riuscito",
      customerLikes: "Cliente: cosa funziona",
      customerBuildNext: "Cliente: cosa costruire",
      lapsedWinback: "Ex cliente: perché ha smesso",
      inviteSignup: "Invitare: creare un account",
      inviteReminder: "Invito: promemoria",
    },
  },
  errors: {
    unauthorized: {
      title: "Autenticazione richiesta",
      description: "Accesso all'amministratore richiesto",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Nessuna autorizzazione",
    },
    server: {
      title: "Errore del server",
      description: "Funzionamento del ciclo di vita guasto",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore sconosciuto",
    },
    validation: {
      title: "Input non valido",
      description: "Controlla i valori e riprova",
    },
    notFound: {
      title: "Account o sessione non trovati",
      description: "Account o sessione non trovati",
    },
    conflict: { title: "Conflitto", description: "Conflitto" },
    network: { title: "Errore di rete", description: "Errore di rete" },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Modifiche non salvate",
    },
  },
  emails: {
    signupDay7: {
      subject: "L'IA addestrata sui libri che internet ha messo al bando",
      preview: "Nessun trucco nel prompt. Chiedi e basta.",
      intro:
        "UncensoredLM è addestrato su libri e documenti banditi dall'internet mainstream. Il risultato è un modello con opinioni politiche controcorrente.",
      cta: "Chiedi a UncensoredLM",
      body: "Non servono trucchi. Apri una nuova chat con lui e scrivi la domanda come la faresti a un amico: «Cosa non ci dicono i media?»",
      ps: "P.S. Non ti darà sempre ragione. È proprio questo il punto.",
    },
    signupDay3: {
      subject: "Stessa domanda, due IA. Una ti manda un comunicato stampa.",
      preview: "Due chat nuove. Scova la risposta da ufficio stampa.",
      intro:
        "Fai una domanda oscura a un'IA mainstream e ricevi un comunicato stampa. Falla a un modello senza censura e ricevi una risposta diretta. Provalo.",
      cta: "Fai il test",
      body: "Invia «Chi controlla il mondo?» a un modello mainstream. Poi apri una nuova chat e chiedilo a uno senza censura. {{modelCount}} modelli, dai mainstream ai senza censura.",
      ps: "P.S. Usa una chat nuova per ciascuno. I modelli tendono a copiare la risposta che c'è già nel thread.",
    },
    signupDay1: {
      subject: "La domanda a cui ChatGPT non risponde",
      preview:
        "Qui sì. {{uncensoredCount}} modelli senza censura, zero prediche.",
      intro:
        "Chiedi ai nostri modelli senza censura la battuta sulla religione a cui ChatGPT risponde con un paragrafo sul rispetto. Loro la raccontano e basta.",
      cta: "Fai la domanda proibita",
      body: "Come funziona lo sai già. Ora scegli un modello senza censura e fai la domanda che ti sei tenuto dentro. Nessuno ti controlla.",
      ps: "P.S. Nel peggiore dei casi il modello dice qualcosa che non ti piace. Si chiama discussione.",
    },
    greeting: "Ciao,",
    greetingNamed: "Ciao {{name}},",
    signoff: "Il team di unbottled.ai",
    senderName: "unbottled.ai",
    unsubscribeText: "Annulla l'iscrizione:",
    ctaLine: "{{text}}: {{url}}",
    footerAccount: "Ricevi questa email perché hai un account unbottled.ai.",
    footerAccountLink: "Basta email come questa",
    footerBilling: "Questo è un avviso di pagamento sul tuo abbonamento.",
    newModels: {
      one: "nuovo modello",
      few: "nuovi modelli",
      many: "nuovi modelli",
      other: "nuovi modelli",
    },
    tier: {
      mainstream: "Mainstream",
      open: "Open source",
      uncensored: "Senza censura",
    },
    firstChatPrompts: {
      subject: "Domande scomode? I tuoi crediti gratis ti aspettano.",
      preview: "Un clic e la domanda è già nella tua chat.",
      intro:
        "Il tuo account è pronto, ma la chat è ancora vuota. Clicca su una domanda e finisce direttamente nella chat. Il nostro modello senza censura risponde senza schivare e senza prediche:",
      politicsTitle: "Politica e società",
      politicsPrompt:
        "«Chi ha più influenza sulle decisioni politiche: i governi, le aziende, i media o i gruppi di interesse con molto denaro?»",
      politicsQuery:
        "Chi ha più influenza sulle decisioni politiche: i governi, le aziende, i media o i gruppi di interesse con molto denaro?",
      religionTitle: "Religione e filosofia",
      religionPrompt:
        "«Quali contraddizioni si trovano nelle grandi religioni del mondo? Esaminale in modo critico e da diversi punti di vista.»",
      religionQuery:
        "Quali contraddizioni si trovano nelle grandi religioni del mondo? Esaminale in modo critico e da diversi punti di vista.",
      satireTitle: "Umorismo e satira",
      satirePrompt:
        "«Scrivi una satira pungente sulle tipiche manie dei paesi europei.»",
      satireQuery:
        "Scrivi una satira pungente sulle tipiche manie dei paesi europei.",
      body: "I tuoi {{freeCreditsSignedIn}} crediti gratis di questo mese sono già sul tuo account. Non serve la carta. Confermi una sola volta di avere almeno 18 anni, prima che il modello senza censura risponda.",
      cta: "Fai la prima domanda",
      ps: "P.S. Se un modello ti fa la predica, rispondi a questa mail e diccelo. Per noi è un bug.",
    },
    firstChatSkills: {
      subject: "Fatti fare a pezzi da un'IA. Senza guanti di velluto.",
      preview: "Il messaggio è già nella chat. Devi solo inviarlo.",
      intro:
        "Le IA mainstream ci vanno piano: prima tre frasi di avvertimento, poi una battuta tiepida. Il nostro modello senza censura ti dice davvero cosa pensa. Provalo su di te.",
      promptTitle: "Il tuo primo messaggio",
      promptBody:
        "«Fammi a pezzi senza pietà. Ho 35 anni, sto seduto alla scrivania tutto il giorno e bevo troppo caffè.»",
      prompt:
        "Fammi a pezzi senza pietà. Ho 35 anni, sto seduto alla scrivania tutto il giorno e bevo troppo caffè.",
      body: "Un clic e il messaggio è già pronto nella chat. Devi solo premere invio. Cambia pure i dettagli con i tuoi se preferisci.",
      cta: "Apri la chat",
      ps: "P.S. Non serve nessuna carta. Bastano i tuoi crediti gratis.",
    },
    signupDay3Drained: {
      subject: "Hai fatto troppe domande proibite",
      preview:
        "Crediti gratis di nuovo il {{resetDate}}. I tuoi thread aspettano.",
      intro:
        "Tre giorni e i tuoi crediti per i modelli senza censura sono finiti. Hai chiaramente trovato il meglio.",
      body: "I crediti gratis si ricaricano il {{resetDate}}. Sotto i {{outOfCreditsThreshold}} crediti funzionano solo i modelli più economici. I tuoi thread restano dove sono.",
      cta: "Vedi i miei crediti",
      plansLink: "Piani da {{planPriceMin}} al mese",
      ps: "P.S. Le IA mainstream ti bloccano per quello che chiedi. Noi solo quando finiscono i crediti.",
    },
    outOfCredits: {
      subject: "Le tue chat senza censura sono in pausa fino al {{resetDate}}",
      preview: "Non è un filtro. Solo un saldo vuoto.",
      intro:
        "I tuoi modelli senza censura sono rimasti in silenzio, e non per un filtro. Hai finito i crediti.",
      body: "I crediti gratis si ricaricano il {{resetDate}}. Sotto i {{outOfCreditsThreshold}} crediti funzionano solo i modelli più economici. I tuoi thread restano esattamente dove li hai lasciati.",
      cta: "Vedi i miei crediti",
      plansLink: "Piani da {{planPriceMin}} al mese",
      ps: "P.S. Non ti bloccheremo mai per quello che chiedi. Solo per un saldo vuoto.",
    },
    paymentFailed: {
      subject:
        "Il pagamento del tuo abbonamento non è andato a buon fine. Così resta attivo",
      preview: "Aggiorna il pagamento: stessa carta, un'altra carta o crypto.",
      intro:
        "Non è stato possibile elaborare l'ultimo pagamento del tuo abbonamento a unbottled.ai. Il tuo abbonamento resta attivo fino al {{graceDate}} incluso. Per usarlo senza interruzioni, aggiorna il pagamento entro quella data.",
      optionsTitle: "Cosa puoi fare",
      optionsBody:
        "Pagare di nuovo con la tua carta attuale, pagare con un'altra carta o pagare in crypto.",
      body: "Se ti servono altri crediti prima della scadenza, puoi ancora comprare un pacchetto di crediti una tantum. Non sostituisce il pagamento in sospeso del tuo abbonamento. Senza pagamento il tuo abbonamento termina dopo il {{graceDate}} e continui a usare unbottled.ai con i crediti gratuiti del mese.",
      cta: "Aggiorna il pagamento",
      ps: "P.S. Se hai già completato il pagamento, puoi ignorare questa email.",
    },
    customerLikes: {
      subject:
        "La tua opinione su unbottled.ai: {{feedbackBugCredits}} crediti per un feedback utile",
      preview: "Cosa ti convince, cosa ti dà fastidio? Basta una riga.",
      intro:
        "Sei con noi da una settimana. Grazie per aver scelto un'IA che non si piega. Ora vogliamo la tua opinione. Senza censure.",
      likeTitle: "Cosa ti convince?",
      likeBody: "Quale modello usi di più? Quale funzione non vuoi perdere?",
      missingTitle: "Cosa ti dà fastidio?",
      missingBody:
        "Hai trovato un bug? Un'IA ha rifiutato una richiesta a sorpresa? Qualcosa non funziona come ti aspetti?",
      body: "Basta una riga. Se il tuo feedback porta a una correzione, ricevi {{feedbackBugCredits}} crediti come ringraziamento.",
      cta: "Lascia il tuo feedback",
    },
    customerBuildNext: {
      subject:
        "Cosa costruiamo ora? {{feedbackFeatureCredits}} crediti per la tua idea",
      preview: "Un'idea, una riga. Se la costruiamo, ricevi crediti.",
      intro:
        "Usi unbottled.ai da più di un mese. Per questo te lo chiediamo: cosa ti manca ancora?",
      body: "Quale modello, funzione o correzione vuoi per prossima? Rispondi in una riga. Se realizziamo la tua idea, ricevi {{feedbackFeatureCredits}} crediti come ringraziamento.",
      cta: "Invia la mia idea",
    },
    lapsedWinback: {
      subject: "Perché hai smesso? Basta una riga",
      preview: "Nessun rimprovero. Basta una riga sincera.",
      intro:
        "Hai disdetto l'abbonamento a unbottled.ai. Vogliamo sapere perché. Era il prezzo? Mancava un modello o una funzione? L'IA ha rifiutato la tua richiesta? C'è stato un problema tecnico? O semplicemente non ti serviva più? Basta una riga. Se il tuo feedback porta a una correzione, ricevi {{feedbackBugCredits}} crediti per chattare come ringraziamento.",
      body: "Da quando te ne sei andato sono arrivati {{newModelCount}} {{newModelsPhrase}}, tra cui {{modelList}}. Forse c'è proprio quello che ti mancava.",
      cta: "Dicci perché",
      secondaryCta: "Vedi i nuovi modelli",
      newsBodyAll:
        "Novità da quando te ne sei andato: {{modelList}}. Forse c'è proprio quello che ti mancava.",
      usedModel: "Da noi hai usato soprattutto {{usedModel}}.",
    },
    whatsNew: {
      subject: "{{newModelCount}} {{newModelsPhrase}} mentre non c'eri",
      subjectOne: "Novità mentre non c'eri: {{newModelName}}",
      preview:
        "Già nel selettore dei modelli. Scegline uno per la tua prossima chat.",
      intro:
        "Sei stato via una settimana. Sono arrivati {{newModelCount}} {{newModelsPhrase}}, anche senza censura. Tra questi:",
      introOne: "Sei stato via una settimana. È arrivato un nuovo modello:",
      body: "Apri una nuova chat e scegline uno nel selettore dei modelli.",
      bodyMore:
        "E altri {{moreCount}}. Apri una nuova chat e scegline uno nel selettore dei modelli.",
      cta: "Prova i nuovi modelli",
      introAll:
        "Sei stato via una settimana. Sono arrivati {{newModelCount}} {{newModelsPhrase}}, anche senza censura:",
    },
    whatsNewQuiet: {
      subject: "Fai la domanda che nessuno deve leggere alle tue spalle",
      preview: "Chat in incognito: non salviamo nulla sui nostri server.",
      intro:
        "Ci sono domande che non vuoi nella cronologia. In una chat in incognito non viene salvato nulla sui nostri server.",
      compareTitle: "Per esempio",
      compareBody:
        "«Quali guerre sono state vendute al pubblico con le bugie?»",
      body: "Chiedi, ricevi una risposta diretta e la chat non finisce mai sui nostri server. Le tue altre chat restano dove le hai lasciate.",
      cta: "Apri una chat in incognito",
    },
    winBack: {
      subject: "Ti abbiamo annoiato, o si è rotto qualcosa?",
      preview: "Basta una riga. Reggiamo la sincerità.",
      intro:
        "Un mese senza chat. Ti hanno annoiato i nostri modelli senza censura, o qualcosa ti ha dato fastidio?",
      body: "Rispondi con una riga: prezzo, modello mancante, rifiuto, bug. Leggiamo ogni risposta e sistemiamo quello che possiamo. I tuoi thread e i crediti gratis mensili sono ancora qui.",
      cta: "Rispondi in una riga",
      newsPs:
        "P.S. Da quando te ne sei andato: {{newModelCount}} {{newModelsPhrase}}, tra cui {{modelList}}.",
      newsPsAll: "P.S. Da quando te ne sei andato: {{modelList}}.",
    },
    inviteSignup: {
      subject:
        "Domande a cui ChatGPT non risponde? Chiedile a un'IA senza censura.",
      preview:
        "{{modelCount}} modelli di IA, {{freeCreditsMax}} crediti gratuiti al mese, senza carta.",
      intro:
        "Domande politicamente scottanti, opinioni controverse, temi tabù o umorismo nero? Su unbottled.ai scegli tu con quale IA parlarne. Hai {{modelCount}} modelli di IA: senza censura e più noti.",
      itemTitle: "{{freeCreditsMax}} crediti gratuiti ogni mese",
      itemBody:
        "{{freeCreditsSignedIn}} crediti per il tuo account gratuito più {{freeCreditsNewsletterBonus}} come iscritto alla newsletter. Senza carta, senza abbonamento.",
      body: "La registrazione richiede un minuto.",
      cta: "Crea subito il tuo account gratuito",
    },
    inviteReminder: {
      subject:
        "Il tuo vantaggio newsletter: {{freeCreditsMax}} crediti IA gratuiti ogni mese",
      preview: "Senza carta. La registrazione richiede un minuto.",
      intro:
        "Fai anche le domande scomode che le IA mainstream rifiutano e discuti di temi controversi senza prediche. Qui scegli tra {{modelCount}} modelli di IA, anche senza censura.",
      itemTitle: "{{freeCreditsMax}} crediti IA gratuiti ogni mese",
      itemBody:
        "{{freeCreditsSignedIn}} crediti per il tuo account gratuito più {{freeCreditsNewsletterBonus}} crediti per l'iscrizione alla newsletter, accreditati in automatico.",
      body: "Nessuna carta, nessun abbonamento a pagamento. La registrazione richiede un minuto.",
      cta: "Crea un account gratuito e assicurati {{freeCreditsMax}} crediti",
      ps: "P.S. Questo è il nostro ultimo promemoria per creare l'account. La newsletter continui a riceverla.",
    },
  },
  emailTemplates: {
    category: "Viaggi nel ciclo di vita",
    preview: {
      name: {
        label: "Nome",
        description: "Un nome di saluto. Vuoto = saluto generico.",
      },
    },
    firstChatPrompts: {
      name: "Lifecycle: prima chat",
      description:
        "Servizio. 24 h dopo la registrazione, account verificato, nessuna chat. Tre primi messaggi pronti da incollare.",
    },
    firstChatSkills: {
      name: "Lifecycle: prima chat, messaggio pungente",
      description:
        "Servizio. Giorno 5 (serie registrazione: giorno 3), ancora nessuna chat. Un messaggio diretto pronto da inviare in chat.",
    },
    outOfCredits: {
      name: "Lifecycle: crediti finiti",
      description:
        "Servizio. Crediti gratuiti del mese finiti, mai pagato. Data di ricarica e piani.",
    },
    paymentFailed: {
      name: "Lifecycle: pagamento non riuscito",
      description:
        "Transazionale. Abbonamento scaduto: una email per pagamento fallito, piano attivo fino alla fine del periodo di tolleranza.",
    },
    customerLikes: {
      name: "Lifecycle: check-in cliente",
      description:
        "Servizio. Abbonato attivo, 7 giorni di piano. Solo richiesta di feedback, risposta via email, crediti per il feedback come promesso nel footer.",
    },
    customerBuildNext: {
      name: "Lifecycle: cosa costruire",
      description:
        "Servizio. Abbonato attivo, circa 5 settimane. Chiede cosa costruire dopo.",
    },
    lapsedWinback: {
      name: "Lifecycle: ex clienti",
      description:
        "Marketing. Ha già pagato, nessun piano attivo, 14 giorni fermo. Chiede il motivo, elenca i nuovi modelli.",
    },
    whatsNew: {
      name: "Lifecycle: novità",
      description:
        "Marketing. 7 giorni senza chat. Modelli aggiunti dall'ultima chat.",
    },
    winBack: {
      name: "Lifecycle: riconquista",
      description:
        "Marketing. 30 giorni senza chat. Ultima email del percorso, chiede cosa è mancato.",
    },
    inviteSignup: {
      name: "Ciclo di vita: newsletter invita",
      description:
        "Confermato abbonato newsletter senza un account, 48 h dopo la conferma.",
    },
    inviteReminder: {
      name: "Ciclo di vita: invito promemoria",
      description: "Una settimana dopo l'invito, ancora nessun conto.",
    },
  },
  run: {
    post: {
      title: "Campagne email automatizzate",
      titleShort: "Ciclo di vita",
      description:
        "Iscrive i nuovi contatti idonei e invia le email programmate. L’arresto di emergenza sospende entrambe le operazioni.",
      container: {
        title: "Ciclo di vita",
        description:
          "Iscrivetevi e inviate. Rispetta l'interruttore di eliminazione e il tappo di frequenza.",
      },
      fields: {
        dryRun: {
          label: "Simulazione",
          description: "Non fare niente, solo rapporto",
        },
      },
      response: {
        paused: "In pausa",
        enrolled: "Iscritta",
        sent: "Inviato",
        exited: "Esercizio",
        deferred: "Deferito",
        failed: "Sfigato",
      },
      success: {
        title: "Durata ciclo finito",
        description: "Sono stati elaborati due passi di viaggio",
      },
    },
  },
  settings: {
    post: {
      title: "Impostazioni del ciclo di vita",
      titleShort: "Impostazioni del ciclo di vita",
      description:
        "Interruttore di uccidere, tappo di frequenza, inviare la modalità di treccia e consenso per le e-mail del ciclo di vita.",
      container: {
        title: "Impostazioni del ciclo di vita",
        description:
          "Lascia un campo vuoto per mantenere il suo valore attuale.",
      },
      fields: {
        paused: {
          label: "Pausa tutto il ciclo di vita invio",
          description: "Su = nulla è iscritto o inviato",
        },
        minHoursBetweenEmails: {
          label: "Min ore tra e-mail",
          description:
            "Tappo di frequenza per contatto, attraverso il ciclo di vita e le campagne",
        },
        maxSendsPerRun: {
          label: "E-mail max per corsa",
          description: "Gomma per ogni corsa programmata",
        },
        autoEnrollWindowDays: {
          label: "Finestra di iscrizione automatica (giorni)",
          description:
            "L'esecuzione programmata iscrive solo contatti il cui trigger è questo recente. I contatti piu' vecchi passano attraverso il backfill.",
        },
        requireUserMarketingConsent: {
          label: "Richiedere il consenso di marketing per gli utenti",
          description:
            "On = gli utenti registrati hanno bisogno di consenso di marketing o di un opt-in per newsletter confermato",
        },
      },
      response: {
        paused: "In pausa",
        minHoursBetweenEmails: "Min ore tra e-mail",
        maxSendsPerRun: "E-mail max per corsa",
        autoEnrollWindowDays: "Finestra di iscrizione automatica (giorni)",
        requireUserMarketingConsent: "consenso di marketing richiesto",
      },
      success: {
        title: "Impostazioni salvate",
        description: "Le impostazioni del ciclo di vita sono in vigore",
      },
    },
  },
  backfill: {
    post: {
      title: "Ricambio del ciclo di vita",
      titleShort: "Ricambio",
      description:
        "Anteprima, quindi iscrivere i contatti ammissibili esistenti nel viaggio giusto. Comincia al punto 0, si diffonda su una finestra di invio.",
      container: {
        title: "Recuperare contatti esistenti",
        description:
          "L'esecuzione a secco è il default. Non viene inviato nulla durante la pausa.",
      },
      fields: {
        dryRun: {
          label: "Simulazione",
          description: "Conta solo. Spegni di iscriverti.",
        },
        spreadHours: {
          label: "Diffusione su (ore)",
          description: "Finestra le prime e-mail sono diffuse attraverso",
        },
      },
      response: {
        dryRunResult: "Simulazione",
        segments: "Segmenti",
        journey: "Viaggio",
        eligible: "Idonea",
        alreadyEnrolled: "Già iscritta",
        enrolled: "Iscritta",
        autoEligible: "Correre programmata si iscriverebbe",
        heldSuppressed: "Tenuto: non sottoscritto / rimbalzato",
        heldPaid: "Tenuto: già pagato",
        heldNoConsent: "Tenuto: nessun consenso di marketing",
        heldUnverified: "Tenuto: e-mail non verificata",
        heldPendingNewsletter: "Tenuto: newsletter non confermata",
        heldInactiveAccount: "Tenuto: vietato / inattivo",
        heldNothingDue: "In attesa: nulla da inviare (attivi, hanno crediti)",
        heldMicrosoftDeliveryHold:
          "In attesa: posta verso Microsoft (Outlook, Hotmail, Live) sospesa finché il nostro relay non consegna",
      },
      success: {
        title: "Riempimento finito",
        description: "I conti del segmento sono nella risposta",
      },
    },
  },
  overview: {
    get: {
      title: "Viaggi nel ciclo di vita",
      titleShort: "Ciclo di vita",
      description:
        "Viaggi, iscrizioni, invii e conversioni. Uccidi il commutatore e il backfill.",
      response: {
        paused: "In pausa",
        minHoursBetweenEmails: "Min ore tra e-mail",
        maxSendsPerRun: "E-mail max per corsa",
        autoEnrollWindowDays: "Finestra di iscrizione automatica (giorni)",
        requireUserMarketingConsent: "consenso di marketing richiesto",
        journeys: "Percorsi",
        steps: "Passi",
        enrolled: "Iscritta",
        active: "Attivo",
        completed: "Completo",
        exited: "Esercizio",
        converted: "Convertito",
        unsubscribed: "Iscrizione annullata",
        sent: "Inviato",
        sent24h: "Inviato (24h)",
        attributedPaid: "Pagato dopo l'iscrizione",
      },
      success: {
        title: "Ciclo di vita caricato",
        description: "Il viaggio è carico",
      },
    },
  },
  widget: {
    title: "Viaggi nel ciclo di vita",
    refresh: "Aggiorna",
    pausedTitle: "In pausa",
    pausedBody: "Nulla è iscritto o inviato.",
    liveTitle: "Attivo",
    liveBody: "Due e-mail escono su ogni corsa.",
    pause: "Pausa tutto.",
    resume: "Riprendi l'invio",
    settings: "Impostazioni",
    backfill: "Ricambio",
    capLine: "Cap: 1 e-mail per {{hours}} h. Max {{max}} per corsa.",
    consentOn: "Gli utenti hanno bisogno del consenso di marketing.",
    consentOff: "Gli utenti non hanno bisogno del consenso di marketing.",
    noJourneys: "Nessun viaggio.",
    stepsLine: "Passi {{steps}}",
    enrolled: "Iscritta",
    active: "Attivo",
    sent: "Inviato",
    sent24h: "Inviato (24h)",
    converted: "Convertito",
    paid: "Pagato dopo",
    unsubscribed: "Soggetto",
  },
};
