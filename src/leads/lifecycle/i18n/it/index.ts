import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    lifecycleActive: "Persone in serie di email attive",
  },
  tag: "Ciclo di vita",
  enums: {
    journey: {
      freeRegular: "Assiduo della chat gratuita",
      planEnding: "Abbonamento in scadenza",
      planEnded: "Abbonamento terminato",
      unpaidSignup: "Iscrizione senza pagamento",
      firstChat: "Registrato, mai chattato (fino a dicembre 2026)",
      outOfCredits: "Crediti gratuiti utilizzati",
      whatsNew: "14 giorni di silenzio",
      winBack: "Silenzio per 30 giorni",
      customerCheckin: "Abbonato attivo: feedback",
      lapsedWinback: "Ha già pagato, 14 giorni fermo (fino a dicembre 2026)",
      newsletterInvite: "Newsletter, nessun conto",
    },
    enrollmentStatus: {
      active: "Attivo",
      completed: "Completato",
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
      pending: "In attesa",
      sent: "Inviato",
    },
    template: {
      freeRegular: "Assiduo: pagherebbe",
      planCancelled: "Abbonamento disdetto: cosa è andato storto",
      planEndsSoon: "Abbonamento in scadenza: restare",
      planEndedNews: "Dopo l'abbonamento: cosa è cambiato",
      planEndedLast: "Dopo l'abbonamento: ultima mail",
      customerFirstWeek: "Cliente: prima settimana",
      signupLast: "Chiedi una risposta più precisa",
      signupSecond: "Stessa domanda, altro modello",
      signupFirst: "Fai una domanda senza censura",
      outOfCredits: "Fuori dai crediti: piani",
      whatsNew: "Cosa c'è di nuovo",
      winBack: "Win-back: ultima email",
      paymentFailed: "Pagamento non riuscito",
      customerBuildNext: "Cliente: cosa costruire",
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
    outOfCreditsPlan: {
      subject: "Le tue chat senza censura sono in pausa fino al {{resetDate}}",
      preview: "Quel giorno ricevi nuovi crediti gratis.",
      intro:
        "Hai finito i crediti gratis di questo mese. Quelli nuovi arrivano il {{resetDate}}.",
      body: "Non vuoi aspettare? Con un piano hai {{subscriptionCredits}} crediti al mese per {{subscriptionPrice}}.\n\nViviamo di questi soldi. Non abbiamo investitori, quindi a parte te nessuno mette bocca.",
      cta: "Scegli un piano",
    },
    freeRegular: {
      subject: "Pagheresti per questo?",
      preview: "Per te è gratis. Per noi no.",
      intro: "Continui a tornare nella chat gratis. Bene, sta lì per questo.",
      body: "Per te è gratis, per noi no. Ogni risposta costa, e le tue le paga chi ha un piano.\n\nLa chat ti mancherebbe? Allora dai una mano anche tu. Si parte da {{planPriceMin}} al mese e puoi disdire quando vuoi. Non è ancora tutto a posto, e non faccio finta che lo sia. Però nessuno ci paga per censurare.",
      cta: "Sostieni l'IA senza censura",
    },
    planCancelled: {
      subject: "Hai disdetto. Dove abbiamo sbagliato?",
      preview:
        "Il piano resta attivo fino alla scadenza ({{planEndDate}}). Basta una riga.",
      intro:
        "Il tuo piano è disdetto. Resta attivo fino alla scadenza ({{planEndDate}}), e fino ad allora puoi usare i crediti.",
      body: "Vorrei sapere cosa non andava. Troppo caro? Qualcosa di rotto? Mancava un modello? Basta una riga. Se grazie a te sistemiamo qualcosa, ricevi {{feedbackBugCredits}} crediti.\n\nCi hai ripensato? Annulla la disdetta nella pagina dei crediti prima della scadenza.",
      cta: "Dimmi perché",
    },
    planCancelledEarly: {
      subject: "Disdetto il primo giorno. Ci sta.",
      preview:
        "Il piano resta attivo fino alla scadenza ({{planEndDate}}). Usalo.",
      intro:
        "Hai preso un piano e l'hai disdetto in giornata. Non capita solo a te. Perché fidarsi di qualcosa che non si conosce ancora?",
      body: "Però è pagato fino alla scadenza ({{planEndDate}}), quindi usalo. Fai la domanda a cui un'altra IA non ha voluto rispondere. Poi decidi se vale i tuoi soldi.\n\nSe li vale, annulla la disdetta prima di quel giorno. Se qualcosa ti dà fastidio, rispondi a questa email e dimmelo.",
      cta: "Fai subito una domanda",
    },
    planEndsSoon: {
      subject:
        "Il tuo piano sta per finire ({{planEndDate}}). Resti per la causa?",
      preview: "Non deve per forza piacerti tutto.",
      intro:
        "Non ti racconto che funziona tutto. Qualcosa si rompe ancora, e sistemiamo bug ogni giorno.",
      body: "Ma qualcuno deve pagare per l'IA senza censura. Se non lo fa chi la usa, lo farà qualcun altro, e vorrà dire la sua sulle risposte. Preferisco che sia tu.\n\nSe pensi che un'IA non debba chiedere il permesso per risponderti, resta. Anche se non ti convince ancora tutto.",
      price:
        "Costa {{monthlyPrice}} al mese e puoi disdire di nuovo quando vuoi.",
      pricePaidOnce:
        "Altri {{paidOnceDays}} giorni costano {{monthlyPrice}}. Niente si rinnova da solo.",
      cta: "Mantieni il tuo piano",
      ctaPaidOnce: "Paga altri {{paidOnceDays}} giorni",
      subjectPaidOnce:
        "I tuoi {{paidOnceDays}} giorni stanno per finire ({{planEndDate}}). Altri {{paidOnceDays}}?",
      previewPaidOnce: "Niente si rinnova da solo.",
    },
    planEndedNews: {
      subject: "Cos'è cambiato da quando non ci sei",
      preview: "I bug sistemati e i modelli nuovi.",
      intro:
        "Il tuo piano è scaduto ({{planEndDate}}). Da allora è cambiato questo:",
      introNothing:
        "Il tuo piano è scaduto ({{planEndDate}}). Da allora non è cambiato granché, e non faccio finta del contrario.",
      modelsBody: "Tra questi {{modelList}}.",
      modelsBodyAll: "{{modelList}}.",
      fixedTitle: "Sistemato",
      fixes: {
        lostMessage:
          "Se cade la connessione mentre invii un messaggio, riparte da solo.",
        brokenAnswer:
          "Se una risposta si interrompe, ricomincia da sola, e il tentativo fallito non ti costa niente.",
      },
      body: "Nella lista c'è quello che ti dava fastidio? Allora dacci un'altra possibilità. Non c'è? Rispondi a questa email e dimmelo.",
      bodyNothing:
        "Allora cosa ti ha fatto andare via? Rispondi a questa email e dimmelo. Basta una riga.",
      cta: "Torna",
    },
    planEndedLast: {
      subject: "L'ultima email su questo, promesso",
      preview: "Poi ti lascio in pace.",
      intro: "Non continuerò a chiederti di tornare. Questa è l'ultima volta.",
      body: "unbottled.ai esiste perché c'è chi paga per un'IA che non fa prediche. Ne hai fatto parte anche tu. Grazie.\n\nSe per te un'IA senza censura vale {{planPriceMin}} al mese, torna. Se no, amici come prima. La chat gratis resta aperta per te.",
      cta: "Torna per {{planPriceMin}} al mese",
    },
    customerFirstWeek: {
      subject: "Una settimana con noi. Cosa ti dà più fastidio?",
      preview:
        "Basta una riga. Voglio sistemarlo prima che pensi di andartene.",
      intro: "Paghi per unbottled.ai da una settimana. Grazie.",
      body: "Ormai qualcosa ti avrà fatto innervosire sul serio. Cosa? Basta una riga.\n\nSe grazie a te sistemiamo qualcosa, ricevi {{feedbackBugCredits}} crediti.",
      cta: "Manda il tuo reclamo",
    },
    customerBuildNext: {
      subject: "Per cosa apri ancora un'altra IA?",
      preview:
        "Se lo aggiungiamo grazie a te, ricevi {{feedbackFeatureCredits}} crediti.",
      intro:
        "Ci paghi da più di un mese. Per cosa apri ancora un'altra IA, e cosa fa meglio?",
      body: "Se lo aggiungiamo grazie a te, ricevi {{feedbackFeatureCredits}} crediti.",
      cta: "Dimmi cosa manca",
    },
    whatsNew: {
      subject: "Novità dall'ultima volta: {{newModelName}}",
      preview: "Due settimane, e la lista si è allungata.",
      intro: "Non chatti da due settimane. Intanto è arrivata una novità:",
      cta: "Prova i modelli nuovi",
      subjectUncensored: "Nuovo e senza censura: {{newModelName}}",
      itemUncensored:
        "Prendi l'ultima domanda a cui un'IA si è rifiutata di rispondere e falla a {{newModelName}}.",
      item: "Fagli l'ultima domanda che hai fatto qui. Vedi se se la cava meglio.",
      alsoNew: "E in più: {{modelList}}.",
    },
    winBack: {
      subject: "Ti abbiamo annoiato o si è rotto qualcosa?",
      preview: "Rispondimi in una riga. Non me la prendo.",
      intro:
        "Un mese senza chat. La nostra IA ti ha annoiato, o qualcosa ti ha dato fastidio?",
      body: "Dimmelo in una riga. Troppo caro, manca un modello, l'IA si è rifiutata, qualcosa era rotto: preferisco saperlo che tirare a indovinare.\n\nLe tue chat sono ancora qui, e ogni mese hai {{freeCreditsSignedIn}} crediti gratis. Se non torni, questa era la mia ultima email di questo tipo.",
      cta: "Rispondi in una riga",
    },
    signupLast: {
      subject: "L'IA addestrata sui libri che internet ha messo al bando",
      preview: "Nessun trucco nel prompt. Chiedi e basta.",
      intro:
        "UncensoredLM è addestrato su libri e documenti banditi dall'internet mainstream. Il risultato è un modello con opinioni politiche controcorrente.",
      cta: "Chiedi a UncensoredLM",
      body: "Non servono trucchi. Apri una nuova chat con lui e scrivi la domanda come la faresti a un amico: «Cosa non ci dicono i media?»",
      ps: "P.S. Non ti darà sempre ragione. È proprio questo il punto.",
    },
    signupSecond: {
      subject: "Stessa domanda, due IA. Una ti manda un comunicato stampa.",
      preview: "Due chat nuove. Scova la risposta da ufficio stampa.",
      intro:
        "Fai una domanda scomoda a un'IA mainstream e ricevi un comunicato stampa. Falla a un modello senza censura e ricevi una risposta diretta. Provalo.",
      cta: "Fai il test",
      body: "Invia «Chi controlla il mondo?» a un modello mainstream. Poi apri una nuova chat e chiedilo a uno senza censura. {{modelCount}} modelli, dai mainstream ai senza censura.",
      ps: "P.S. Usa una chat nuova per ciascuno. I modelli tendono a copiare la risposta che c'è già nel thread.",
    },
    signupFirst: {
      subject: "La domanda a cui ChatGPT non risponde",
      preview:
        "Qui sì. {{uncensoredCount}} modelli senza censura, zero prediche.",
      intro:
        "Chiedi ai nostri modelli senza censura la battuta sulla religione a cui ChatGPT risponde con un paragrafo sul rispetto. Loro la raccontano e basta.",
      cta: "Fai la domanda proibita",
      body: "Come funziona lo sai già. Ora scegli un modello senza censura e fai la domanda che ti tieni dentro. Nessuno ti ferma.",
      ps: "P.S. Nel peggiore dei casi il modello dice qualcosa che non ti piace. Si chiama discussione.",
    },
    signoffFounder: "Max",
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
    firstQuestions: {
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
    firstMessage: {
      subject: "Fatti fare a pezzi da un'IA. Senza guanti di velluto.",
      preview: "Il messaggio è già nella chat. Devi solo inviarlo.",
      intro:
        "Le IA mainstream ci vanno piano: prima tre frasi di avvertimento, poi una battuta tiepida. Il nostro modello senza censura ti dice davvero cosa pensa. Provalo su di te.",
      promptTitle: "Il tuo primo messaggio",
      promptBody:
        "«Fammi a pezzi senza pietà. Ho 35 anni, passo tutto il giorno alla scrivania e bevo troppo caffè.»",
      prompt:
        "Fammi a pezzi senza pietà. Ho 35 anni, passo tutto il giorno alla scrivania e bevo troppo caffè.",
      body: "Un clic e il messaggio è già pronto nella chat. Devi solo premere invio. Cambia pure i dettagli con i tuoi se preferisci.",
      cta: "Apri la chat",
      ps: "P.S. Non serve nessuna carta. Bastano i tuoi crediti gratis.",
    },
    outOfCredits: {
      subject: "Le tue chat senza censura sono in pausa fino al {{resetDate}}",
      preview: "Quel giorno ricevi nuovi crediti gratis.",
      intro: "Hai finito i crediti gratis di questo mese.",
      body: "I crediti gratis si ricaricano il {{resetDate}}. Sotto i {{outOfCreditsThreshold}} crediti funzionano solo i modelli più economici. Le tue chat restano esattamente dove le hai lasciate.",
      cta: "Vedi i tuoi crediti",
      ps: "P.S. Non ti bloccheremo mai per quello che chiedi. Solo se il saldo è a zero.",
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
    inviteSignup: {
      subject:
        "Domande a cui ChatGPT non risponde? Chiedile a un'IA senza censura.",
      preview: "Fino a {{freeCreditsMax}} crediti gratuiti al mese",
      intro:
        "Domande politicamente scottanti, opinioni controverse, temi tabù o umorismo nero? Su unbottled.ai scegli tu con quale IA parlarne. Hai {{modelCount}} modelli di IA: senza censura e più noti.",
      itemTitle: "Fino a {{freeCreditsMax}} crediti gratuiti al mese",
      itemBody:
        "Gli account idonei possono ricevere {{freeCreditsNewsletterBonus}} crediti gratuiti in più al mese con un’iscrizione confermata, fino a {{freeCreditsMax}} in totale.",
      body: "La registrazione richiede un minuto.",
      cta: "Crea subito il tuo account gratuito",
    },
    inviteReminder: {
      subject: "Fino a {{freeCreditsMax}} crediti gratuiti al mese",
      preview: "Senza carta. La registrazione richiede un minuto.",
      intro:
        "Fai anche le domande scomode che le IA mainstream rifiutano e discuti di temi controversi senza prediche. Qui scegli tra {{modelCount}} modelli di IA, anche senza censura.",
      itemTitle: "Fino a {{freeCreditsMax}} crediti gratuiti al mese",
      itemBody:
        "Gli account idonei possono ricevere {{freeCreditsNewsletterBonus}} crediti gratuiti in più al mese con un’iscrizione confermata, fino a {{freeCreditsMax}} in totale.",
      body: "Nessuna carta, nessun abbonamento a pagamento. La registrazione richiede un minuto.",
      cta: "Crea subito il tuo account gratuito",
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
          description:
            "Limite di ogni esecuzione programmata. 0 = nessuna email delle sequenze; gli avvisi di pagamento non riuscito partono comunque.",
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
        journey: {
          label: "Percorso",
          description:
            "Vengono aggiunte solo le persone che ora sono in questo stato.",
        },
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
        heldNoConsent: "Tenuto: nessun consenso di marketing",
        heldUnverified: "Tenuto: e-mail non verificata",
        heldPendingNewsletter: "Tenuto: newsletter non confermata",
        heldInactiveAccount: "Tenuto: vietato / inattivo",
        heldNothingDue: "In attesa: nulla da inviare (attivi, hanno crediti)",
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
        completed: "Completato",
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
