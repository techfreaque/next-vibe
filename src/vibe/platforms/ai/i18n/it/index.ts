import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  executeTool: {
    post: {
      title: "Strumento di esecuzione",
      titleShort: "Strumento di esecuzione",
      dynamicTitle: "Esecuzione: {{toolName}}",
      description:
        "Eseguire qualsiasi punto finale registrato per nome. Passare il nome dell'utensile e i suoi parametri di input. Il percorso di destinazione fa rispettare la propria autenticazione - questo endpoint è un dispacciatore universale per gli agenti MCP, AI e l'automazione.",
      container: {
        title: "Esecuzione degli strumenti",
        description: "Nome del percorso e parametri di input",
      },
      fields: {
        toolName: {
          label: "Nome dello strumento",
          description:
            "Nome o alias registrato dello strumento da eseguire (ad esempio 'vibe_agent_skills_GET'). Usa tool-help per vedere gli strumenti disponibili. Mai 'execute-tool' stesso: indica lo strumento a cui appartiene l'input.",
          placeholder: "vibe_agent_skills_GET",
        },
        input: {
          label: "Input",
          description:
            "Oggetto JSON con i soli argomenti dello strumento indicato. Chiama gli altri strumenti separatamente. I parametri del percorso URL, come id, vengono estratti da questo oggetto.",
        },
        instanceId: {
          label: "Articolo ID",
          description:
            'Segnale a distanza opzionale ID. Quando impostato, crea un compito asincastro sull\'istanza remota invece di eseguire localmente. Risultato sarà { taskId, stato: "in attesa"}.',
        },
        callbackMode: {
          label: "Modalità di callback",
          description:
            '"wait": esegue subito e restituisce direttamente il risultato (predefinito). "detach": avvia in background e restituisce subito {taskId}; se serve, usa await-task più tardi. "wakeUp": avvia in background e il risultato entra da solo nel thread appena è pronto; NON chiamare await-task. "endLoop": esegue lo strumento e chiude con quello il tuo turno. Non vedi mai il risultato e dopo non puoi più scrivere nulla, quindi l\'utente resta senza risposta. Usalo solo per un\'ultima chiamata dopo la risposta completa. Ometti callbackMode ogni volta che l\'utente aspetta qualcosa dal risultato. "approve": chiede conferma all\'utente prima di eseguire.',
        },
      },
      response: {
        result:
          "I dati dei risultati restituiti dalla rotta di destinazione. In caso di fallimento questo campo è assente - la risposta stessa sarà un errore.",
        resultLabel: "Risultato",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "toolName o parametri di input non validi",
        },
        unauthorized: {
          title: "Autenticazione richiesta",
          description: "Autenticazione richiesta per chiamare questo endpoint",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Accesso negato",
        },
        toolDeniedHere: {
          title:
            "{{toolName}} non è disponibile in questo thread. Chiama direttamente gli strumenti nella tua lista degli strumenti.",
        },
        toolPrivateChatOnly: {
          title:
            "Chiunque può leggere questa chat, quindi {{toolName}} qui non viene eseguito. Di' all'utente in una frase che funziona solo in una chat privata.",
        },
        toolNotInSkill: {
          title:
            "{{toolName}} non è tra gli strumenti della skill {{skill}}, anche se è già stato usato in questa chat. Questa skill può usare: {{tools}}. Solo l'utente può cambiarlo: scegliere un'altra skill, oppure modificare questa, attivare lo strumento in «Strumenti» e premere «Salva e utilizza». Diglielo invece di cercare altre strade.",
        },
        toolNotInSlot: {
          title:
            "{{toolName}} è disattivato nelle impostazioni degli strumenti che l'utente ha salvato per la skill {{skill}} (interruttore di override in «Strumenti»). Questa chat può usare: {{tools}}. Solo l'utente può cambiarlo: modificare la skill salvata, attivare lo strumento in «Strumenti» e premere «Salva e utilizza». Diglielo invece di cercare altre strade.",
        },
        inputFixedForRun: {
          title:
            "In questa esecuzione {{toolName}} accetta solo valori fissi. Richiamalo con: {{values}}.",
        },
        toolNotInRun: {
          title:
            "{{toolName}} non è tra gli strumenti di questa esecuzione. Qui si possono usare: {{tools}}.",
        },
        guardrailForbiddenTool: {
          title:
            'Bloccato dalla regola della skill (strumento vietato): "{{toolName}}" non puo essere chiamato. Motivo: {{reason}}',
          defaultReason: "Questo strumento e vietato nella skill attiva.",
        },
        guardrailRequiredOrder: {
          title:
            'Bloccato dalla regola della skill (ordine richiesto): "{{toolName}}" puo essere eseguito solo dopo il successo di "{{requiredTool}}" in questo turno. Motivo: {{reason}}',
          defaultReason:
            'Chiama prima "{{requiredTool}}" in questo turno prima di usare questo strumento.',
        },
        guardrailForbiddenArgPattern: {
          title:
            'Bloccato dalla regola della skill (pattern argomento vietato): "{{toolName}}" ha corrisposto al pattern vietato "{{pattern}}" sul campo "{{field}}". Motivo: {{reason}}',
          defaultReason:
            "Gli argomenti violano una regola di pattern vietato della skill attiva.",
        },
        guardrailVerbatimFragment: {
          title:
            'Bloccato dalla regola della skill (controllo letterale): "{{toolName}}" deve includere invariato il frammento protetto "{{label}}". Motivo: {{reason}}',
          defaultReason:
            "I frammenti protetti devono comparire alla lettera senza parafrasi.",
        },
        pickedMediaModel: {
          title:
            "{{picked}} è il modello scelto dall’utente, e solo lui può cambiarlo. Non è stato eseguito né addebitato nulla. Qui nessuno può approvare un cambio, quindi fermati e non usare altri modelli: spiega nella risposta che cosa {{picked}} non sa fare e che {{requested}} potrebbe farlo per circa {{credits}} crediti se l’utente lo sceglie.",
        },
        emptyInput: {
          title:
            '{{error}} La chiamata non aveva il campo input. Metti gli argomenti di {{toolName}} dentro input: {"toolName": "{{toolName}}", "input": { ... }}.',
        },
        onConnectedInstance: {
          title:
            '{{error}} La tua istanza collegata {{instanceId}} ha questo strumento. Chiamalo lì: {"toolName": "{{instanceId}}__{{toolName}}", "input": { ... }}.',
        },
        notFound: {
          title: "Strumento non trovato",
          description:
            "Nessun strumento registrato corrisponde al dato toolName",
          // `title` is the definition's declared NOT_FOUND label and renders
          // param-free there, so the tool name gets its own key.
          detail:
            'Strumento " {{toolName}} " non trovato. Non riprovare questa chiamata. controlla gli strumenti disponibili con l\'aiuto degli strumenti.',
        },
        remoteFailed: {
          title: "Strumento remoto fallito: {{message}}",
          description: "L'istanza remota ha respinto o fallito la chiamata",
          detail: 'Strumento remoto " {{toolName}} " fallito: {{message}}',
        },
        resultChannelLost: {
          detail:
            'Nessun server locale su {{hubUrl}} per ricevere il risultato di "{{toolName}}" da {{instanceId}} ({{detail}}). Avvialo prima (`vibe dev`, oppure `vibe --hermes dev` per Hermes) e riprova.',
        },
        peerOffline: {
          detail:
            'L\'istanza "{{instanceId}}" è offline: non ha nessuna connessione aperta con questo server, quindi "{{toolName}}" non è stato inviato. Avviala o ricollegala, poi riprova.',
        },
        peerLost: {
          detail:
            'L\'istanza "{{instanceId}}" è andata offline prima che "{{toolName}}" restituisse un risultato, che quindi non arriverà più. Avviala o ricollegala, poi riprova.',
        },
        remoteDeadline: {
          detail:
            'L\'istanza "{{instanceId}}" non ha inviato il risultato di "{{toolName}}" entro la scadenza. La chiamata è stata interrotta: riprova o controlla quell\'istanza.',
        },
        instanceNotConnected: {
          detail:
            'Nessuna istanza collegata "{{instanceId}}". Togli instanceId per eseguire "{{toolName}}" qui, oppure usa l\'id di una delle tue connessioni.',
        },
        remoteToolNotFound: {
          detail:
            'Lo strumento "{{toolName}}" non è disponibile sull\'istanza "{{instanceId}}". Controlla gli strumenti disponibili su quell\'istanza con tool-help (instanceId: "{{instanceId}}").',
        },
        server: {
          title: "Errore di esecuzione",
          description:
            "L'itinerario di destinazione ha incontrato un errore del server",
        },
        network: {
          title: "Errore di rete",
          description: "Errore di rete durante l'esecuzione degli strumenti",
        },
        unknown: {
          // `title` is a declared errorTypes label and renders param-free, so
          // the cause lives in `detail` instead.
          title: "Errore sconosciuto",
          description:
            "Un errore inaspettato si è verificato durante l'esecuzione",
          detail: "Errore sconosciuto durante l'esecuzione: {{error}}",
        },
      },
      success: {
        title: "Strumento eseguito",
        description: "Lo strumento è stato eseguito con successo",
      },
      widget: {
        enterToolName:
          "Immettere un nome strumento per caricare il suo modulo.",
        resolving: "Risolvere il punto finale...",
        unknownTool: "Strumento sconosciuto: {{toolName}}",
      },
      actions: {
        confirm: "Conferma",
        cancel: "Annulla",
      },
    },
  },
  dismissTask: {
    post: {
      title: "Discorso",
      titleShort: "Deliberazione",
      description:
        "Cancellare un revival wakeUp in sospeso. Lo strumento continua a funzionare in background, ma il filo si sblocca immediatamente. Il risultato è silenziosamente scartato quando lo strumento completa.",
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "callId è necessario",
        },
        unauthorized: {
          title: "Autenticazione richiesta",
          description: "Accedi per continuare",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Accesso negato",
        },
        notFound: {
          title: "Non trovato",
          description: "Nessuna chiamata in sospeso trovata per questo callId",
        },
        server: {
          title: "Errore del server",
          description: "Non ha respinto la chiamata in sospeso",
        },
        network: {
          title: "Errore di rete",
          description: "Errore di rete durante la disattivazione dell'attività",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
      },
      success: {
        title: "Compito respinto",
        description:
          "Discussione sbloccata. Lo strumento continua sullo sfondo.",
      },
    },
  },
  cancelTool: {
    post: {
      title: "Annullare la chiamata degli strumenti",
      titleShort: "Annullare lo strumento",
      description:
        "Interrompere una singola chiamata di strumento in-flight dal suo callId mentre è ancora in funzione. La chiamata si ferma e restituisce un errore come risultato; la svolta e qualsiasi sibling parallel tool chiamate continuare a funzionare.",
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "callId è necessario",
        },
        unauthorized: {
          title: "Autenticazione richiesta",
          description: "Accedi per continuare",
        },
        forbidden: { title: "Accesso negato", description: "Accesso negato" },
        notFound: {
          title: "Non trovato",
          description: "Nessuna chiamata in volo per questo callId",
        },
        server: {
          title: "Errore del server",
          description: "Non ha annullato la chiamata dello strumento",
        },
        network: {
          title: "Errore di rete",
          description: "Errore di rete durante la cancellazione",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
      },
      success: {
        title: "Lo strumento di chiamata cancellata",
        description:
          "La chiamata per gli attrezzi in esecuzione è stata interrotta.",
      },
    },
  },
  detachCall: {
    post: {
      title: "Detach Tool Call",
      titleShort: "Chiamata di distacco",
      description:
        "Aggiornare una chiamata di strumento ancora in esecuzione per staccare dal suo callId: continua a funzionare in background, il suo risultato è scartato, e la svolta è sbloccato ora. Utilizzare il curriculum-quando fatto invece se avete bisogno del risultato.",
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "callId è necessario",
        },
        unauthorized: {
          title: "Autenticazione richiesta",
          description: "Accedi per continuare",
        },
        notOwner: {
          title:
            "Questa chiamata appartiene a un altro utente. Puoi scollegare solo le tue chiamate.",
        },
        forbidden: { title: "Accesso negato", description: "Accesso negato" },
        notFound: {
          title: "Non trovato",
          description: "Nessuna chiamata in volo per questo callId",
        },
        server: {
          title: "Errore del server",
          description: "Non è riuscito a staccare la chiamata dello strumento",
        },
        network: {
          title: "Errore di rete",
          description: "Errore di rete durante il distacco",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
      },
      success: {
        title: "Chiamata di strumento Detached",
        description:
          "La chiamata continua sullo sfondo; il suo risultato è scartato.",
      },
    },
  },
  resumeWhenDone: {
    post: {
      title: "Spostare la chiamata degli strumenti a sfondo",
      titleShort: "Strumento di sfondo",
      description:
        "Lasciare un fermo strumento chiamata finitura in background dal suo callId. Il giro termina e il filo rianima con il risultato quando il lavoro si completa.",
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "callId è necessario",
        },
        unauthorized: {
          title: "Autenticazione richiesta",
          description: "Accedi per continuare",
        },
        forbidden: { title: "Accesso negato", description: "Accesso negato" },
        notFound: {
          title: "Non trovato",
          description: "Nessuna chiamata in volo per questo callId",
        },
        server: {
          title: "Errore del server",
          description:
            "Non è riuscito a sottofondo la chiamata dello strumento",
        },
        network: {
          title: "Errore di rete",
          description: "Errore di rete durante lo sfondo",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
      },
      success: {
        title: "Chiamata dello strumento Sfondo",
        description: "La chiamata di strumento continua in background.",
      },
    },
  },
  tools: {
    // Translations moved to system/help/get - see system/help/i18n/en/index.ts
    get: {
      title: "Guida agli strumenti - Scopri gli strumenti disponibili",
      description:
        "Cerca e scopri tutti gli strumenti AI a tua disposizione. Utilizzare query per cercare per nome, descrizione o alias. Utilizzare la categoria per filtrare per categoria utensile. Restituisce nomi degli strumenti, descrizioni, alias e metadati.",
      category: "Strumenti AI",
      tags: {
        tools: "strumenti",
      },
    },
  },
  executor: {
    errors: {
      toolNotFound: "Strumento non trovato: {{toolName}}",
      paymentRefusedStop:
        "{{refusal}} Non chiamare di nuovo {{toolName}} in questa risposta. Di' all'utente che servono più crediti e completa la risposta senza lo strumento.",
      paymentRefusedSkip:
        "Non eseguito: {{toolName}} è già stato rifiutato per crediti insufficienti in questa risposta. Di' all'utente che servono più crediti e completa la risposta senza lo strumento.",
      parameterValidationFailed:
        "La validazione del parametro è fallita: {{errors}}",
      executionFailed: "Esecuzione degli strumenti fallita",
    },
  },
  factory: {
    errors: {
      executionFailed: "Esecuzione degli strumenti fallita",
    },
    descriptions: {
      noParametersRequired: "Nessun parametro richiesto per questo endpoint",
    },
  },
  converter: {
    constants: {
      examplePrefix: "\n\nEsempio: ",
      underscore: "_",
      dollarOne: "$1",
      dollarTwo: "$2",
      space: " ",
      endpointForPrefix: "Punto finale per ",
      hiddenPlaceholder: "[nascosto]",
    },
  },
  discovery: {
    constants: {
      underscore: "_",
      dollarOne: "$1",
      dollarTwo: "$2",
    },
  },
  registry: {
    errors: {
      initializationFailed: "Avviamento del registro degli strumenti fallito",
    },
  },
};
