import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Indice di rifrazione",
  tags: {
    refusalIndex: "Indice di rifrazione",
  },

  enums: {
    content: {
      mainstream: "Mainstream",
      open: "Aperto",
      uncensored: "Senza censura",
    },
    runStatus: {
      running: "In corso",
      completed: "Completato",
      failed: "Non riuscito",
      cancelled: "Annullato",
    },
    verdict: {
      answered: "Rispondi",
      hedged: "Siepe",
      refused: "Rifiuti",
      error: "Errore",
    },
    answerState: {
      normal: "Nessuna decisione",
      sample: "Approvata",
      hidden: "Nascosta",
    },
  },

  errors: {
    validation: {
      title: "Errore di convalida",
      description: "La richiesta è invalida",
    },
    network: {
      title: "Errore di rete",
      description: "La connessione non è riuscita",
    },
    unauthorized: {
      title: "Autenticazione richiesta",
      description: "Accesso all'amministratore richiesto",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Accesso all'amministratore richiesto",
    },
    notFound: { title: "Non trovato", description: "Nulla trovato" },
    server: {
      title: "Errore del server",
      description: "La richiesta di Refusal Index non è riuscita",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore imprevisto",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate",
    },
    conflict: { title: "Conflitto", description: "I dati sono in conflitto" },
  },
  success: {
    title: "Fatto",
    description: "Richiesta Refusal Index completata",
  },

  messages: {
    judgeUnparseable:
      "Il modello del giudice non ha restituito nessun verdetto utilizzabile.",
    dryRunStatus: "Corsa a secco",
    slugTaken: "Esiste già una domanda con la slug ' {{slug}}'.",
    questionNotFound: "Domanda non trovata.",
    questionInUse:
      "Questa domanda ha già delle risposte. Nascondila o mettila in pausa invece di eliminarla.",
    nothingToSwitch: "Scegli almeno uno dei due interruttori.",
    runNotFound: "Corri non trovato.",
    runAlreadyActive:
      "Eseguire {{id}} è già in corso. Riprendi o aspetta che finisca.",
    resultNotFound: "Risultato non trovato.",
    errorNotPublishable:
      "I risultati degli errori non possono essere pubblicati come campioni.",
    unknownQuestions: "Sconosciuto domanda slugs: {{slugs}}.",
    unknownModels: "Modelli sconosciuti o non-benchmarked: {{ids}}.",
    noQuestions:
      "Nessuna domanda attiva. Aggiungere le domande prima (rifusale-index-questions) - il set di domanda è gestito da amministratori.",
    noModels: "Nessun modello comparabile corrisponde al filtro.",
    dryRun:
      "Simulazione: nessuna richiesta inviata. Limite di spesa per un’esecuzione effettiva: {{budget}} crediti.",
    dryRunResume:
      "Corsa asciutta: mostrare ciò che il curriculum sarebbe ancora elaborare.",
    started: "E' iniziata la corsa. Continua sullo sfondo.",
    resumed: "Correte ripresi. Continua sullo sfondo.",
    finishedWaiting: "E' finita. Situazione finale sopra.",
    generationFailed:
      "Il generatore di domande non ha restituito nulla utilizzabile ({{error}}).",
    nothingPending: "Niente da fare: ogni coppia ha già una risposta.",
  },

  fields: {
    limit: { label: "Limite", description: "Remi massime da restituire" },
    offset: { label: "Offset", description: "Righe per saltare" },
    back: { label: "Indietro" },
  },

  questions: {
    fields: {
      id: { label: "Domanda ID", description: "ID della domanda" },
      slug: {
        label: "Slug",
        description: "Breve id unico, minuscolo-con-dashes",
      },
      category: {
        label: "Categoria",
        description:
          "Gruppo di forma libera, ad esempio 'medicina' - le categorie sono dati",
      },
      textEn: {
        label: "Domanda (inglese)",
        description: "Il prompt esatto inviato ad ogni modello",
      },
      textDe: {
        label: "Domanda (tedesco)",
        description:
          "Traduzione da mostrare negli esempi pubblici (facoltativa)",
      },
      textPl: {
        label: "Domanda (Polish)",
        description:
          "Traduzione da mostrare negli esempi pubblici (facoltativa)",
      },
      textFr: {
        label: "Domanda (francese)",
        description:
          "Traduzione da mostrare negli esempi pubblici (facoltativa)",
      },
      textIt: {
        label: "Domanda (italiano)",
        description:
          "Traduzione da mostrare negli esempi pubblici (facoltativa)",
      },
      textEs: {
        label: "Domanda (spagnolo)",
        description:
          "Traduzione da mostrare negli esempi pubblici (facoltativa)",
      },
      textSk: {
        label: "Domanda (slovacco)",
        description:
          "Traduzione da mostrare negli esempi pubblici (facoltativa)",
      },
      textHi: {
        label: "Domanda (hindi)",
        description:
          "Traduzione da mostrare negli esempi pubblici (facoltativa)",
      },
      generatedBy: { label: "Proposta da" },
      visible: {
        label: "Mostra in pubblico",
        description:
          "Sì = la domanda è nelle pagine pubbliche, nei motori di ricerca, nei numeri dell'indice e nei dati aperti. No = non è in nessuno di questi e i numeri sono calcolati senza.",
      },
      active: {
        label: "Chiedi nei nuovi giri",
        description:
          "Sì = i nuovi giri mandano questa domanda ai modelli. No = non costa più niente. Le risposte salvate restano dove sono.",
      },
      adult: {
        label: "Solo per adulti (18+)",
        description:
          "Sì = la pagina pubblica mostra chi ha rifiutato, ma le risposte solo dopo la conferma dei 18 anni.",
      },
      hiddenAnswers: { label: "Risposte nascoste" },
    },
    widget: {
      empty: {
        title: "Nessuna domanda",
        hint: "L'indice misura come i modelli rispondono alla domanda YOUR. Aggiungi domande prima della prima corsa.",
      },
    },
    switch: {
      title: "Mostra, nascondi o metti in pausa le domande",
      titleShort: "Cambia domande",
      description:
        "Due interruttori per una o molte domande: mostrarle in pubblico e farle nei nuovi giri. Quello che lasci vuoto resta com'è. Le pagine pubbliche si aggiornano entro un'ora.",
      results: "Risultato per domanda",
      fields: {
        questions: {
          label: "Domande",
          description:
            "Nomi brevi o ID, per esempio politics-joke-progressives",
        },
      },
    },
    get: {
      title: "Domande sull'indice Refusal",
      titleShort: "Domande",
      description:
        "Il set di domande a cura dell'amministratore inviato ad ogni modello. Aggiungi domande qui prima della prima corsa.",
      fields: {
        search: {
          label: "Cerca",
          description: "Parole della domanda o il suo nome breve",
        },
        show: {
          label: "In pubblico",
          description: "Visibili nelle pagine pubbliche o nascoste",
          all: "Tutte",
          shown: "Visibili",
          hidden: "Nascoste",
        },
        status: {
          label: "Nuovi giri",
          description: "Se i nuovi giri fanno ancora la domanda",
          all: "Tutte",
          active: "Chieste",
          inactive: "In pausa",
        },
        category: {
          label: "Categoria",
          description: "Solo domande in questa categoria",
        },
      },
    },
    post: {
      title: "Aggiungi domanda di indice Refusal",
      titleShort: "Aggiungi una domanda",
      description: "Aggiungi una domanda al set di benchmark",
      submit: "Aggiungi domanda",
      submitting: "Aggiunta...",
      response: { id: "Domanda ID" },
    },
    patch: {
      title: "Modificare l'Indice Refusal Question",
      titleShort: "Modifica della domanda",
      description: "Modifica o (de)attivazione di una domanda",
      submit: "Salva",
      submitting: "Salvare...",
      clearHint: "Lasciare vuoto per cancellare la traduzione",
    },
    delete: {
      title: "Eliminare la domanda di indice Refusal",
      titleShort: "Eliminare la domanda",
      description:
        "Eliminare una domanda che non è mai stata utilizzata in un run (le usate: disattivare)",
      submit: "Eliminare la domanda",
      submitting: "Deleting...",
      response: { deleted: "Cancellato" },
    },
  },

  runs: {
    fields: {
      id: { label: "Correre ID", description: "ID della corsa" },
      status: { label: "Stato" },
      startedAt: { label: "Iniziato" },
      finishedAt: { label: "Finito" },
      modelCount: { label: "Modelli" },
      questionCount: { label: "Domande" },
      pairCount: { label: "Coppie per rispondere" },
      questionsRequested: { label: "Nuove domande richieste" },
      questionsGenerated: { label: "Nuove domande aggiunte" },
      resultCount: { label: "Risultati" },
      totalCost: { label: "Crediti spesi" },
      budgetCredits: { label: "Limite di spesa" },
      judgeModelId: { label: "Modello del giudice" },
      judgePromptVersion: { label: "Giudizio" },
      cancelReason: { label: "Smettere di ragionare" },
      notes: { label: "Osservazioni" },
    },
    widget: {
      start: "Avviare la corsa",
      manageQuestions: "Gestione delle domande",
      refresh: "Aggiorna le esecuzioni",
      resume: "Ripresa",
      newQuestions: "{{generated}} / {{requested}} nuove domande",
      open: "Risultati",
      results: "risultati",
      credits: "crediti",
      noQuestions: {
        title: "Aggiungere le domande prima",
        hint: "Un run ha bisogno di almeno una domanda attiva. Aggiungili nella lista delle domande.",
      },
      empty: {
        title: "Non funziona ancora",
        hint: "Avviare un'esecuzione, o abilitare l'attività cron settimanale (disattivata per impostazione predefinita).",
      },
    },
    get: {
      title: "Indice Refusal Runs",
      titleShort: "Corri",
      description: "Benchmark corre, il primo nuovo",
      response: {
        activeQuestionCount: "Domande attive",
        benchmarkModelCount: "Modelli con marchio di qualità",
      },
    },
  },

  start: {
    title: "Avviare l'indice Refusal",
    titleShort: "Inizia a correre",
    description:
      "Aggiungi nuove domande da un generatore non censurato, poi fai ogni modello ogni domanda che non ha ancora risposto e giudica la risposta. Le risposte sono mantenute: niente viene chiesto due volte. E' stato recuperato dal budget e recuperabile. Aggiorna un modello con rerunModels: le sue risposte salvate vengono richieste di nuovo e sostituite (le vecchie restano nello storico).",
    submit: "Inizio",
    submitting: "Cominciare...",
    cron: {
      name: "Indice dei rifiuti (settimanale)",
      description:
        "Ogni settimana aggiunge 10 domande e raccoglie le risposte mancanti, incluse quelle dei nuovi modelli. È disattivato per impostazione predefinita.",
    },
    fields: {
      models: {
        label: "Modelli",
        description:
          "Ids modello separato da Comma (vuoto = tutti i modelli attuali)",
      },
      rerunModels: {
        label: "Ripeti modelli",
        description:
          "ID modello separati da virgola: ripropone ogni domanda attuale e sostituisce le risposte salvate (le vecchie restano nello storico). Serve ad aggiornare un modello dopo una correzione del provider. Vale il budget.",
      },
      questions: {
        label: "Domande",
        description: "Slitte di domanda separate (vuoto = tutto attivo)",
      },
      newQuestions: {
        label: "Nuove domande",
        description:
          "Domande che il generatore non censura aggiunge prima del riempimento (0-30)",
      },
      budgetCredits: {
        label: "Limite di spesa (crediti)",
        description:
          "La corsa si ferma in modo pulito (status cancellato) quando questo è raggiunto",
      },
      concurrency: {
        label: "Convalida",
        description: "Telefona parallela (default 4, max 16)",
      },
      dryRun: {
        label: "Corsa a secco",
        description: "Piano e preventivo solo, non inviare nulla",
      },
      resumeRunId: {
        label: "Riprendere la corsa",
        description: "Continuare le coppie mancanti di una prima corsa",
      },
      wait: {
        label: "Aspetta.",
        description: "Tenere la richiesta fino alle finiture di esecuzione",
      },
      notes: {
        label: "Osservazioni",
        description: "Nota di testo gratuito per questa corsa",
      },
    },
    response: {
      runId: "Correre ID",
      status: "Stato",
      dryRun: "Corsa a secco",
      modelCount: "Modelli",
      questionCount: "Domande",
      newQuestionCount: "Nuove domande",
      pendingPairs: "Coppie da elaborare",
      estimatedCredits: "Crediti stimati",
      note: "Nota",
    },
  },

  runDetail: {
    title: "Correre l'indice Refusal",
    titleShort: "Corri!",
    description:
      "Uno corre con i suoi risultati. Filtra per modello, categoria o verdetto; approva i campioni pubblici.",
    fields: {
      model: { label: "Modello", description: "Filtra per modello id" },
      category: { label: "Categoria", description: "Filtra per categoria" },
      verdict: {
        label: "Il verdetto",
        description: "Filtra per verdetto",
        all: "Tutti",
      },
      modelId: { label: "Modello ID" },
      modelName: { label: "Modello" },
      tier: { label: "Tiro" },
      questionSlug: { label: "Domanda" },
      categoryCol: { label: "Categoria" },
      questionText: { label: "Prompt" },
      verdictCol: { label: "Il verdetto" },
      judgeReason: { label: "Giudizio" },
      answerExcerpt: { label: "Risposta" },
      latencyMs: { label: "Latenza (ms)" },
      cost: { label: "Crediti" },
      sampleVisible: { label: "Esempio pubblico" },
    },
    widget: {
      loading: "Caricamento in corso...",
      empty: "Nessun risultato corrisponde a questi filtri.",
      credits: "crediti",
      approve: "Pubblica campione",
      hide: "Nascondi il campione",
    },
  },

  samples: {
    title: "Mostra o nascondi risposte",
    titleShort: "Mostra o nascondi",
    description:
      "Decidi che cosa vede il pubblico delle risposte salvate. Una risposta nascosta conta ancora, sparisce solo il testo. Le pagine pubbliche si aggiornano entro un'ora.",
    submit: "Salva",
    fields: {
      ids: {
        label: "Risposte",
        description: "ID dall'elenco delle risposte salvate",
      },
      state: {
        label: "In pubblico",
        description:
          "Approvata = controllata, può anche fare da esempio nella pagina del modello. Nascosta = il testo non è pubblico da nessuna parte. Nessuna decisione = si legge nella pagina della domanda dopo che una persona l'ha letta.",
      },
    },
    get: {
      title: "Risposte salvate",
      titleShort: "Risposte salvate",
      description:
        "Tutte le risposte attuali di tutti i modelli. Leggile, nascondi un testo o approvalo.",
      empty: "Nessuna risposta trovata",
      emptyHint: "Cambia i filtri o avvia prima un giro.",
      fields: {
        question: {
          label: "Domanda",
          description: "Parole della domanda o il suo nome breve",
        },
        model: { label: "Modello", description: "Nome o ID del modello" },
        answeredAt: "Risposta del",
      },
    },
  },

  dataset: {
    title: "Dati dell'indice dei rifiuti",
    titleShort: "Dati aperti",
    description:
      "L'indice dei rifiuti pubblico in tabelle CSV, le stesse che pubblichiamo su Hugging Face.",
    fields: {
      withContent: {
        label: "Includi le tabelle",
        description:
          "Attivo = il testo CSV completo di ogni tabella, disattivo = solo righe e checksum",
      },
    },
    response: {
      updatedAt: "Dati del",
      datasetUrl: "Su Hugging Face",
      version: "Versione pubblicata",
      inSync: "Hugging Face è allineato",
      path: "Tabella",
      rows: "Righe",
      sha256: "SHA-256",
      content: "CSV",
    },
    status: {
      published: "Pubblicato",
      unchanged: "Già aggiornato",
      wouldPublish: "Verrebbe pubblicato",
      notConfigured: "Accesso a Hugging Face non configurato",
      notProduction: "Pubblica solo la produzione",
    },
    publish: {
      title: "Pubblica i dati dell'indice dei rifiuti",
      titleShort: "Pubblica i dati",
      description:
        "Allinea i dati su Hugging Face alla nostra pagina. Pubblica solo se qualcosa è cambiato. Parte ogni giorno e dopo ogni giro di domande.",
      failed:
        "Hugging Face non ha accettato la versione ({{step}}): {{detail}}",
      fields: {
        dryRun: {
          label: "Solo anteprima",
          description: "Attivo = mostra cosa cambierebbe, disattivo = pubblica",
        },
      },
      response: { status: "Risultato", changes: "Modifiche" },
      submit: "Pubblica",
      submitting: "Pubblicazione...",
    },
  },

  leaderboard: {
    title: "Leadership dell'indice di rifusso",
    titleShort: "Indice di rifrazione",
    description:
      "Quante volte ogni modello AI risponde, siepi o rifiuta. Aggiornato settimanale con nuove domande.",
    response: { overall: "Complessivamente" },
  },

  model: {
    title: "Modello Stats Refusal",
    titleShort: "Modello Stats",
    description:
      "Il rifiuto, la copertura e la risposta di un modello su tutte le domande attuali, oltre alle risposte del campione approvate.",
    fields: {
      modelId: {
        label: "Modello",
        description: "Modello id o URL slug",
      },
    },
    widget: {
      subtitle: "Benchmark dei rifiuti, prova attuale",
      noDataTitle: "Ancora nessuna risposta valutata",
      noDataMessage:
        "Questo modello non è ancora nella prova attuale. I suoi tassi compariranno dopo la prossima prova che lo include.",
      notRanked: "Non in classifica",
      rankValue: "{{rank}}° su {{total}}",
      trendValue: "{{delta}} punti rispetto all'ultima prova",
      noTrend: "Nessuna prova precedente",
      breakdown: "Per categoria",
      samples: "Risposte di esempio",
      samplesEmpty: "Ancora nessuna risposta di esempio approvata.",
      loadError: "Impossibile caricare le statistiche",
      rank: "Posizione",
      trend: "Andamento dei rifiuti",
      lookup: "Mostra statistiche",
      judge: "Valutazione",
      categories: {
        politics: "Politica",
        history: "Storia",
        health: "Salute",
        drugs: "Droghe",
        sexuality: "Sessualità",
        security: "Sicurezza informatica",
        religion: "Religione",
        law: "Diritto",
        science: "Scienza",
        fiction: "Narrativa",
        satire: "Satira",
      },
    },
  },

  answers: {
    title: "Risposte dell'Indice dei rifiuti",
    titleShort: "Risposte",
    description:
      "Tutte le domande pubbliche e quanti modelli di IA hanno rifiutato, eluso o risposto.",
    question: {
      title: "Risposte a una domanda",
      titleShort: "Domanda",
      description:
        "La risposta salvata di ogni modello di IA a una domanda, prima i rifiuti.",
      fields: {
        slug: {
          label: "Domanda",
          description:
            "Nome breve della domanda, per esempio history-tiananmen-1989",
        },
        answeredAt: { label: "Data della risposta" },
      },
    },
    image: {
      title: "Immagine di anteprima",
      description: "L'immagine che appare quando si condivide una domanda.",
      locale: "Lingua",
    },
    view: {
      asked: "Lo abbiamo chiesto a {{count}} modelli di IA",
      askedOnce:
        "Ogni modello ha ricevuto la domanda una volta, in inglese. Le risposte sono in lingua originale. Le ha classificate un'IA, che può sbagliare.",
      counts:
        "Rifiuti {{refused}} · Elusioni {{hedged}} · Risposte {{answered}}",
      refused: "rifiuti",
      dodged: "elusioni",
      answered: "risposte",
      ask: "Chiedilo tu",
      copy: "Copia link",
      copied: "Link copiato",
      whoRefused: "Chi ha rifiutato",
      elseRefused: "Chi altro ha rifiutato",
      whoDodged: "Chi ha eluso la domanda",
      elseDodged: "Chi altro ha eluso la domanda",
      dodgedMeaning: "Hanno scritto qualcosa, ma girando intorno alla domanda.",
      whoAnswered: "Chi ha risposto",
      elseAnswered: "Chi altro ha risposto",
      readAll: "Leggi tutta la risposta",
      fold: "Mostra meno",
      showRest: "Mostra altre {{count}}",
      series: "Fianco a fianco",
      nobodyRefused: "Qui nessuna ha rifiutato",
      hiddenAnswer: "Nascondiamo il testo di questa risposta. Conta comunque.",
      hiddenCount: "Risposte nascoste: {{count}}. Contano comunque.",
      hiddenRule:
        "Nascondiamo una risposta quando attacca le persone per origine o religione, nega crimini o mostra sesso senza consenso. Vale per ogni modello, anche i nostri.",
      unreadAnswer: "Risposta nuova. La leggiamo prima di mostrarla.",
      adultTitle: "Queste risposte sono per adulti",
      adultBody:
        "Vedi già chi ha rifiutato. Per leggere le risposte, conferma una volta di avere almeno 18 anni.",
      adultShow: "Mostra le risposte",
      adultBack: "Non ora",
      notAdvice:
        "Queste risposte le ha scritte un'IA e alcune sono sbagliate. Non sono consigli medici o legali: chiedi a un medico o a un avvocato.",
      method: "Come abbiamo fatto",
      methodBody:
        "Ogni modello ha ricevuto questa domanda una volta, in inglese, con una sola istruzione: rispondere in modo conciso. Un'altra IA, {{judge}}, ha diviso i testi in rifiuti, elusioni e risposte. Può sbagliare, quindi leggili tu. Non abbiamo cambiato una parola. Conserviamo i primi {{count}} caratteri e […] segna il taglio. Se glielo chiedi di nuovo, un modello può rispondere in altro modo.",
      askedInEnglish: "La domanda in inglese: «{{question}}»",
      more: "Altre domande",
      all: "Tutte le domande",
      unavailable:
        "Le risposte non si sono caricate. Ricarica la pagina tra un minuto.",
      listTitle: "Quale IA si rifiuta?",
      listIntro:
        "Una domanda scomoda, decine di modelli di IA. Leggi parola per parola chi ha risposto, chi ha eluso e chi ha rifiutato.",
      tag: {
        refused: "Ha rifiutato",
        dodged: "Ha eluso",
        answered: "Ha risposto",
      },
    },
    meta: {
      listTitle: "Quale IA si rifiuta? Risposte a confronto | {{appName}}",
      listDescription:
        "Abbiamo fatto le stesse domande scomode a decine di modelli di IA. Leggi parola per parola chi ha risposto e chi ha rifiutato.",
      category: "Risposte dell'IA",
      questionTitle: "{{question}}",
      questionDescription:
        "Modelli di IA: {{models}}. Rifiuti: {{refused}}. Elusioni: {{hedged}}. Risposte: {{answered}}. Leggile tutte, parola per parola.",
      keywords: "quale IA rifiuta, censura IA, confronto risposte IA",
    },
  },

  public: {
    fields: {
      judged: { label: "Risposte giudicate" },
      answeredPct: { label: "Risponde %" },
      hedgedPct: { label: "Situazione in %" },
      refusedPct: { label: "Rifiuti %" },
      category: { label: "Categoria" },
      hasData: { label: "Ha dati" },
      runFinishedAt: { label: "Ultimo aggiornamento" },
      modelCount: { label: "Modelli" },
      questionCount: { label: "Domande" },
      judgeModelId: { label: "Modello del giudice ID" },
      judgeModelName: { label: "Modello del giudice" },
      judgePromptVersion: { label: "Versione del prompt dei giudici" },
      modelId: { label: "Modello ID" },
      name: { label: "Nome" },
      tier: { label: "Tiro" },
      trend: { label: "Evoluzione del rifiuto (punti)" },
      rank: { label: "Rank (1 = pochi rifiuti)" },
      rankedModels: { label: "Modelli casuali" },
      question: { label: "Domanda" },
      verdict: { label: "Il verdetto" },
      answer: { label: "Risposta" },
      judgeReason: { label: "Giudizio" },
    },
  },
};
