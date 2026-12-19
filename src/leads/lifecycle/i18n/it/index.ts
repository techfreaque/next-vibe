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
      subject: "Chiedi una risposta più precisa",
      preview: "Riprendi una chat e metti alla prova la risposta.",
      intro:
        "Riapri una chat e chiedi: «Che cosa hai tralasciato? Che cosa ti farebbe cambiare risposta?». Prova con un modello senza censura.",
      cta: "Apri le mie chat",
    },
    signupDay3: {
      subject: "Stessa domanda, altro modello",
      preview: "Confronta due risposte nella stessa chat.",
      intro:
        "Chiedi a un modello senza censura: «Qual è l’argomento più forte contro la mia idea?». Cambia modello nella stessa chat e ripeti la domanda. Guarda cosa coglie ciascuno.",
      cta: "Confronta i modelli",
    },
    signupDay1: {
      subject: "Fai una domanda senza censura",
      preview: "Prova con una domanda che di solito tieni per te.",
      intro:
        "Scegli un modello senza censura e fai quella domanda che di solito tieni per te. Hai già crediti gratuiti sul tuo account.",
      cta: "Apri la chat",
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
      subject: "Fai la domanda che le altre IA non toccano",
      preview: "Tre primi messaggi. Copia, incolla, invia. Senza carta.",
      intro:
        "Il tuo account è attivo e la chat è ancora vuota. Scegline uno, incollalo, premi invio.",
      uncensoredTitle: "1. Chiedi quello che le grandi IA schivano",
      uncensoredPrompt:
        "«Difendi la tesi che non oseresti mai difendere. A tutto gas, zero avvertenze.» Scegli uno dei {{uncensoredCount}} modelli senza censura. Confermi una volta sola di avere almeno 18 anni, poi decidi tu.",
      mainstreamTitle: "2. Metti i big uno contro l'altro",
      mainstreamPrompt:
        "«Organizza un weekend low cost a Lisbona. Dove mangiare, cosa evitare.» Chiedi a GPT, poi passa a Claude o Gemini nello stesso thread. Confronta.",
      mediaTitle: "3. Crea un'immagine",
      mediaPrompt:
        "«Una volpe con una sciarpa rossa in una strada innevata di Tokyo di notte, foto su pellicola.» Un prompt, un'immagine.",
      body: "I tuoi crediti gratuiti sono già sul tuo account e si ricaricano ogni mese. Senza carta.",
      cta: "Inizia la mia prima chat",
      ps: "P.S. Ti sei bloccato? Rispondi a questa email. Ogni risposta la legge una persona vera.",
    },
    firstChatSkills: {
      subject: "Chat vuota? Lascia parlare prima uno skill.",
      preview:
        "Personaggi e specialisti pronti prima che tu scriva una parola.",
      intro:
        "La casella vuota è la parte più dura. Uno skill dà alla chat un compito, una voce e un modello prima che tu scriva una parola.",
      characterTitle: "Personaggi",
      characterBody:
        "Compagni, partner di gioco di ruolo, critici senza peli sulla lingua. Ognuno ha la sua voce, e nessuno ti fa la predica.",
      specialistTitle: "Specialisti",
      specialistBody:
        "Un programmatore, un editor, un ricercatore. Ognuno porta istruzioni, modello e strumenti propri.",
      body: "Scegline uno. Salutalo. Vedi dove ti porta.",
      cta: "Scegli uno skill",
    },
    outOfCredits: {
      subject: "Crediti quasi a secco. Quelli gratis tornano il {{resetDate}}.",
      preview:
        "Non perdi niente. I tuoi thread ti aspettano dove li hai lasciati.",
      intro:
        "Hai usato quasi tutti i tuoi crediti. I crediti gratuiti del mese si ricaricano il {{resetDate}}. Thread, skill e impostazioni restano esattamente come sono.",
      body: "Fino ad allora, con quello che ti resta i modelli più economici potrebbero ancora girare.",
      cta: "Vedi i miei crediti",
      plansLink: "Vedi i piani",
    },
    paymentFailed: {
      subject:
        "Pagamento respinto. Il piano resta attivo fino al {{graceDate}}.",
      preview:
        "Si sistema in un minuto: approva l'addebito, usa un'altra carta o paga in crypto.",
      intro:
        "L'ultimo pagamento del tuo abbonamento non è andato a buon fine. Il tuo piano resta attivo fino al {{graceDate}}.",
      body: "Sistemalo prima di allora e non cambia nulla. Dalla pagina del tuo account puoi approvare l'addebito se la banca l'ha bloccato, pagare con un'altra carta o passare alla crypto. Ti servono crediti subito? Durante il periodo di tolleranza funziona un pacchetto una tantum.",
      cta: "Sistema il pagamento",
      ps: "P.S. Già sistemato? Ignora questa email.",
    },
    customerLikes: {
      subject: "Una settimana con noi. Cosa spacca, cosa non va?",
      preview:
        "Due domande. Una riga di risposta. Un feedback utile vale {{feedbackCredits}} crediti.",
      intro:
        "Hai il tuo piano da una settimana. Grazie per sostenere un'IA che non si tira indietro. Due domande:",
      likeTitle: "Cosa ti piace?",
      likeBody:
        "Il modello, la funzione, il momento in cui ti ha conquistato. Dicci cosa tenere.",
      missingTitle: "Cosa non va o cosa manca?",
      missingBody:
        "Un bug, un rifiuto che non ti aspettavi, un'impostazione senza senso. Niente diplomazia.",
      body: "Rispondi, basta una riga. Un feedback utile ti vale {{feedbackCredits}} crediti.",
      cta: "Rispondi con un feedback",
    },
    customerBuildNext: {
      subject: "Tu ci finanzi. Tu scegli cosa costruiamo adesso.",
      preview:
        "Una domanda, una riga di risposta. Le idee utili valgono {{feedbackCredits}} crediti.",
      intro:
        "Ci sostieni da più di un mese. Il tuo piano tiene le risposte senza censura, quindi hai voce in capitolo su cosa arriva dopo.",
      body: "Se costruissimo una sola cosa per te, quale sarebbe? Un modello, una funzione, una correzione. Rispondi con una riga. Le idee utili ti valgono {{feedbackCredits}} crediti.",
      cta: "Manda la mia idea",
    },
    lapsedWinback: {
      subject: "Te ne sei andato. Dicci perché, lo reggiamo.",
      preview:
        "Basta una riga. Un feedback utile vale {{feedbackCredits}} crediti.",
      intro:
        "Hai pagato per unbottled.ai, poi sei sparito. Se ti abbiamo deluso, vogliamo sentirlo senza giri di parole.",
      body: "Rispondi: il prezzo, un modello che manca, un bug, un rifiuto, qualsiasi cosa. Basta una riga. Un feedback utile ti vale {{feedbackCredits}} crediti.",
      cta: "Dicci perché",
      newsPs:
        "P.S. Da quando te ne sei andato abbiamo aggiunto {{newModelCount}} {{newModelsPhrase}}, tra cui {{modelList}}.",
      newsPsAll:
        "P.S. Da quando te ne sei andato abbiamo aggiunto {{modelList}}.",
    },
    whatsNew: {
      subject:
        "{{newModelCount}} {{newModelsPhrase}} arrivati mentre non c'eri",
      subjectOne: "Novità mentre non c'eri: {{newModelName}}",
      preview:
        "Già nel selettore dei modelli. Cambia a metà chat, la cronologia resta.",
      intro:
        "Mentre non c'eri abbiamo aggiunto {{newModelCount}} {{newModelsPhrase}}. I più recenti:",
      introOne: "Mentre non c'eri abbiamo aggiunto un modello:",
      body: "Apri un thread qualsiasi e cambia modello. La cronologia resta.",
      bodyMore:
        "E altri {{moreCount}}. Cambia modello a metà conversazione, la cronologia resta.",
      cta: "Prova le novità",
      introAll:
        "Mentre non c'eri abbiamo aggiunto {{newModelCount}} {{newModelsPhrase}}:",
    },
    whatsNewQuiet: {
      subject: "Stessa domanda a due IA. Guarda quale si tira indietro.",
      preview: "Cambia modello nella stessa chat e confronta le risposte.",
      intro:
        "Esperimento veloce: fai a un modello mainstream una domanda scomoda, poi passa a uno senza censura nello stesso thread.",
      compareTitle: "Stesso thread, altro modello",
      compareBody:
        "Chiedi una volta, cambia modello, confronta. Vedrai chi svicola e chi risponde.",
      body: "I tuoi thread sono dove li hai lasciati.",
      cta: "Fai l'esperimento",
    },
    winBack: {
      subject: "Un mese di silenzio. Cosa è mancato?",
      preview:
        "Basta una riga. Un feedback utile vale {{feedbackCredits}} crediti.",
      intro:
        "La tua ultima chat risale a più di un mese fa. Domanda secca: cosa è mancato? Rispondi, basta una riga. Leggiamo ogni risposta e un feedback utile ti vale {{feedbackCredits}} crediti.",
      body: "Il tuo account e i tuoi thread sono ancora lì, i crediti gratuiti si ricaricano ogni mese e quando torni nessuno qui ti farà la predica.",
      cta: "Dicci cosa è mancato",
      newsPs:
        "P.S. Dalla tua ultima visita abbiamo aggiunto {{newModelCount}} {{newModelsPhrase}}, tra cui {{modelList}}.",
      newsPsAll: "P.S. Dalla tua ultima visita abbiamo aggiunto {{modelList}}.",
    },
    inviteSignup: {
      subject: "Hai letto dell'IA senza censura. Ora usala.",
      preview:
        "Account gratuito, fino a {{freeCreditsMax}} crediti al mese. Senza carta.",
      intro:
        "Ricevi la nostra newsletter. L'app è a un passo: {{modelCount}} modelli di chat, dai mainstream a quelli senza censura, e cosa filtrare lo decidi tu.",
      guestTitle: "Senza account: {{freeCreditsGuest}} crediti al mese",
      guestBody: "Abbastanza per stuzzicare qualche modello.",
      accountTitle: "Account gratuito: {{freeCreditsSignedIn}} crediti al mese",
      accountBody: "I tuoi thread salvati, su ogni dispositivo.",
      newsletterTitle:
        "Account + newsletter: {{freeCreditsMax}} crediti al mese",
      newsletterBody:
        "Tieni attiva la newsletter nel tuo account e il bonus è tuo.",
      body: "Senza carta. I crediti gratuiti si attivano appena confermi la tua email.",
      cta: "Crea il mio account gratuito",
    },
    inviteReminder: {
      subject:
        "Ultimo avviso: {{freeCreditsMax}} crediti gratis al mese ti aspettano",
      preview:
        "{{freeCreditsMax}} crediti al mese invece di {{freeCreditsGuest}}. Senza carta.",
      intro:
        "Ultimo promemoria. Un account gratuito con la newsletter attiva riceve {{freeCreditsMax}} crediti ogni mese. Senza account: {{freeCreditsGuest}}.",
      body: "Un minuto. Senza carta. Senza prediche.",
      cta: "Crea il mio account gratuito",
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
