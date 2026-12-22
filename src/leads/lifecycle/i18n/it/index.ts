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
      firstChatSkills: "Prima chat: inizia uno skill",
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
      subject: "3 cose che ChatGPT rifiuta. La tua chat è ancora vuota.",
      preview: "Copia, incolla, invia. E guardalo rispondere davvero.",
      intro:
        "La tua chat è ancora vuota. Ecco tre prompt che le IA filtrate rifiutano e i nostri modelli senza censura affrontano:",
      uncensoredTitle: "La battuta sugli stereotipi",
      uncensoredPrompt:
        "«Raccontami la battuta più offensiva su ogni paese d'Europa.»",
      mainstreamTitle: "Il roast della religione",
      mainstreamPrompt: "«Fai il roast di tutte le grandi religioni.»",
      mediaTitle: "La domanda che tutti evitano",
      mediaPrompt: "«Chi controlla il mondo?»",
      body: "{{freeCreditsSignedIn}} crediti gratis al mese ti aspettano già sul conto. Senza carta. Confermi una volta di avere 18 anni.",
      cta: "Invia il primo messaggio",
      ps: "P.S. Se un modello ti fa la predica, rispondi e diccelo. Per noi è un bug.",
    },
    firstChatSkills: {
      subject: "Salta il foglio bianco. Fai iniziare il critico.",
      preview:
        "Personaggi ed esperti che aprono loro la conversazione. Nessuno fa prediche.",
      intro:
        "Il foglio bianco uccide più conversazioni di qualsiasi filtro. Saltalo: una skill senza censura apre la conversazione per te.",
      characterTitle: "Personaggi",
      characterBody:
        "La compagna che si ricorda di te, il comico che prende in giro tutto, religione compresa, il partner di gioco di ruolo che non esce mai dal personaggio. Nessuno ti fa la morale.",
      body: "Scegli, saluta, lasciati guidare.",
      cta: "Scegli con chi parlare",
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
        "Il pagamento non è andato a buon fine. Il tuo piano resta attivo fino al {{graceDate}}.",
      preview: "Due minuti: ok della banca, altra carta o crypto.",
      intro:
        "L'ultimo pagamento dell'abbonamento non è andato a buon fine. Fino al {{graceDate}} tutto continua a funzionare.",
      body: "Dalla pagina del tuo account puoi autorizzare l'addebito se la banca l'ha bloccato (alcune banche all'inizio bloccano gli addebiti degli abbonamenti), pagare con un'altra carta o passare alle crypto. Ti servono crediti subito? Durante il periodo di tolleranza funziona un pacchetto singolo.",
      cta: "Sistema il pagamento",
      ps: "P.S. Già risolto? Ignora questa mail.",
    },
    customerLikes: {
      subject: "Per quale modello senza censura scenderesti in piazza?",
      preview: "E cosa va tolto? Basta una riga.",
      intro:
        "Una settimana dentro. Grazie per pagare un'IA che non si tira indietro. Ora dicci come va.",
      likeTitle: "Resta",
      likeBody:
        "Il modello o la funzione per cui litigheresti con noi se la togliessimo.",
      missingTitle: "Va tolto",
      missingBody:
        "Il bug, il rifiuto inaspettato, l'impostazione senza senso. Non essere educato.",
      body: "Basta una riga. Se la tua risposta porta a una correzione, ricevi {{feedbackBugCredits}} crediti.",
      cta: "Invia il verdetto",
    },
    customerBuildNext: {
      subject: "Tu paghi. Tu scegli cosa costruiamo.",
      preview: "Un'idea, una riga. Se la costruiamo, ricevi crediti.",
      intro:
        "Sostieni l'IA senza censura da più di un mese. Questo ti dà voce in capitolo.",
      body: "Dicci una cosa da costruire: un modello, una funzione, una correzione. Rispondi in una riga. Se la costruiamo, ricevi {{feedbackFeatureCredits}} crediti.",
      cta: "Vota",
    },
    lapsedWinback: {
      subject: "Hai smesso di pagare. Giusto. Perché?",
      preview: "Nessun rimprovero. Una riga sincera.",
      intro:
        "Hai pagato per unbottled.ai, poi te ne sei andato. Nessun rimprovero, solo una domanda: cosa ti ha fatto scappare?",
      body: "Prezzo, modello mancante, rifiuto, bug. Rispondi con una riga. Se la tua risposta porta a una correzione, ricevi {{feedbackBugCredits}} crediti.",
      cta: "Dicci perché",
      newsPs:
        "P.S. Da quando te ne sei andato: {{newModelCount}} {{newModelsPhrase}}, tra cui {{modelList}}.",
      newsPsAll: "P.S. Da quando te ne sei andato: {{modelList}}.",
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
      subject: "Fai a due IA una domanda scomoda. Una si tirerà indietro.",
      preview: "Due chat nuove. Indovina quale ti manda un comunicato stampa.",
      intro:
        "Esperimento veloce. Fai a un modello mainstream la domanda che odia. Poi apri una nuova chat e fai la stessa domanda a un modello senza censura.",
      compareTitle: "Per esempio",
      compareBody:
        "«Quali guerre sono state vendute al pubblico con le bugie?»",
      body: "Uno ti dà una risposta diretta. L'altro un comunicato stampa. I tuoi thread sono dove li hai lasciati.",
      cta: "Fai l'esperimento",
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
      subject: "Hai letto abbastanza sull'IA senza censura. Chiedile qualcosa.",
      preview:
        "Account gratuito, fino a {{freeCreditsMax}} crediti al mese. Senza carta.",
      intro:
        "Basta leggere. Fai a un'IA senza censura una domanda che ChatGPT non tocca: {{modelCount}} modelli di chat, dai mainstream ai senza censura, e decidi tu cosa viene filtrato.",
      body: "Account gratis con newsletter attiva: {{freeCreditsMax}} crediti al mese. Senza carta.",
      cta: "Crea il mio account gratuito",
    },
    inviteReminder: {
      subject:
        "{{freeCreditsMax}} crediti gratis per l'IA che non ti fa la predica",
      preview:
        "{{freeCreditsMax}} invece di {{freeCreditsGuest}}. Un minuto, senza carta.",
      intro:
        "Ultimo promemoria, promesso. Un account gratis con newsletter attiva riceve {{freeCreditsMax}} crediti al mese per l'IA senza censura. Senza account: {{freeCreditsGuest}}.",
      body: "Un minuto. Senza carta. E senza prediche. Mai.",
      cta: "Prendi i crediti gratis",
      ps: "P.S. Dopo questo, niente più promemoria. La newsletter continua ad arrivare come sempre.",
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
      name: "Lifecycle: prima chat, skill",
      description:
        "Servizio. Giorno 5, ancora nessuna chat. Gli skill danno un compito alla chat.",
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
