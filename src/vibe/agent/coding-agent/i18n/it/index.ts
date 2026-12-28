import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agent",
  "claude-code": "Claude Code",
  "open-code": "OpenCode",
  codex: "Codex",
  antigravity: "Antigravity CLI",
  idle: "Inattivo",
  running: "In corso",
  completed: "Completato",
  interrupted: "Interrotto",
  failed: "Non riuscito",
  "read-only": "Sola lettura",
  "workspace-write": "Scrittura nell'area di lavoro",
  "danger-full-access": "Accesso completo",
  start: "Avvio",
  message: "Messaggio",
  tool: "Attività dello strumento",
  "antigravity-google": "Antigravity (Google)",
  "antigravity-claude": "Antigravity (Claude)",
  codingAgent: {
    follow: {
      title: "Segui gli agenti di codice",
      description:
        "Il terminale trasmette gli eventi come righe JSON. Riprendi la lettura da un cursore su qualsiasi interfaccia.",
      all: "Tutti gli agenti",
      since: "Dopo il cursore",
      sinceDescription:
        "Per riprendere, usa l’ultimo cursore restituito. Inserisci 0 per leggere dall’inizio.",
      poll: "Leggi una pagina",
      pollDescription:
        "Restituisce una pagina e il cursore successivo, poi termina.",
      events: "Eventi",
      cursor: "Cursore",
      nextCursor: "Cursore successivo",
      more: "Altri eventi disponibili",
      turnId: "ID del turno",
      at: "Ora",
      type: "Evento",
      text: "Messaggio o attività dello strumento",
      invalidFilter: "Scegli un agente o tutti gli agenti.",
      readFailed: "Impossibile leggere il registro degli agenti di codice.",
    },
    accounts: {
      title: "Account Claude",
      description:
        "Mostra gli account Claude a disposizione degli agenti, la loro quota e quale userà la prossima esecuzione.",
      intro:
        "Ogni esecuzione usa l’account da consumare più in fretta per arrivare al 100% entro il reset settimanale. Una conversazione in corso resta sul suo account finché la cache è attiva.",
      refresh: "Misura di nuovo",
      refreshDescription:
        "Controlla gli account misurati almeno un’ora fa. Costa una breve risposta per account.",
      account: "Account",
      email: "E-mail",
      main: "Account principale",
      numbered: "Account {{number}}",
      add: "Aggiungi account",
      back: "Indietro",
      next: "Prossimo in uso",
      signedOut: "Accesso non effettuato",
      signInAgain: "Accedi di nuovo",
      unmeasured: "Nessuna misurazione nell’ultima ora.",
      providers: {
        "claude-code": "Claude Code",
        codex: "Codex",
        antigravity: "Antigravity",
      },
      signIn: {
        newLink: "Richiedi un nuovo link",
        titleFor: "Accedi a {{provider}}",
        provider: "Abbonamento",
        providerDescription:
          "Abbonamento a cui accedere. Se vuoto, Claude Code.",
        finish: "Completa l’accesso",
        finishDescription:
          "Per Codex: attivalo dopo aver inserito il codice sul sito.",
        introSingle:
          "Ricevi un link per accedere con il tuo account. Se hai già effettuato l’accesso, quello nuovo lo sostituisce.",
        stepOpenSingle: "1. Apri il link e accedi.",
        userCode: "Codice per il sito",
        stepUserCode: "2. Inserisci questo codice nella pagina:",
        stepReturn: "3. Torna qui quando la pagina conferma che hai finito.",
        signedInButton: "Ho effettuato l’accesso",
        title: "Accedi a un abbonamento",
        description:
          "Accede a Claude, Codex o Antigravity, oppure aggiunge un account Claude. Senza codice restituisce un link. Poi richiamalo con il codice mostrato dal browser o, per Codex, con finish.",
        accountDescription:
          "Numero dell’account a cui accedere di nuovo. Lascia vuoto per aggiungerne uno.",
        intro:
          "Ricevi un link per accedere con l’account da aggiungere. Gli altri restano collegati.",
        getLink: "Ottieni il link",
        gettingLink: "Recupero del link…",
        stepOpen: "1. Apri il link e accedi con l’account che vuoi aggiungere.",
        openLink: "Apri la pagina di accesso",
        stepCode: "2. Copia il codice mostrato nella pagina e incollalo qui.",
        code: "Codice",
        codeDescription:
          "Il codice del browser. Vale una volta e solo per l’ultimo link.",
        done: "{{account}} è collegato. Le prossime esecuzioni possono usarlo.",
      },
      remove: {
        title: "Rimuovi account Claude",
        description:
          "Disconnette l’account da questo computer ed elimina le sue sessioni agente salvate. Le chat restano.",
        accountDescription: "Numero dell’account da rimuovere.",
        submit: "Rimuovi",
        done: "Account rimosso.",
      },
      errors: {
        waiting:
          "L’accesso non è ancora completo. Inserisci il codice nella pagina, poi riprova.",
        unsupported:
          "Qui l’accesso non funziona su Windows. Avvia il server su Linux o macOS.",
        noCli:
          "{{provider}} non è installato su questo computer. Installalo prima.",
        mainAccount:
          "L’account principale è già collegato. Per cambiarlo, esegui `claude auth login` nel terminale.",
        unknownAccount: "Questo account non esiste.",
        noLink: "{{provider}} non ha restituito alcun link. {{detail}}",
        expired: "Questo link è scaduto. Richiedine uno nuovo.",
        rejected:
          "Accesso non riuscito. {{detail}} Richiedi un nuovo link e riprova.",
        duplicate:
          "{{email}} è già collegato. Passa prima all’altro account Claude nel browser.",
      },
    },
    usage: {
      title: "Quote degli agenti di codice",
      description:
        "Controlla le quote settimanali e di cinque ore, le scadenze e gli obiettivi di consumo. Scopri quale provider ha più quota settimanale residua.",
      refresh: "Aggiorna le quote",
      refreshDescription:
        "Misura subito Antigravity. Claude Code e Codex vengono controllati solo se l’ultimo rilevamento risale ad almeno un’ora fa.",
      weekly: "Settimana",
      fiveHour: "Cinque ore",
      capturedAt: "Ora del rilevamento",
      snapshotAgeHours: "Età del rilevamento in ore",
      stale: "Rilevamento obsoleto",
      probeError: "Ultimo controllo della quota non riuscito",
      probeErrorSummary: "Controllo della quota non riuscito: {{error}}",
      recommend: "Provider consigliato",
      unavailable: "Non disponibile",
      windowSummary:
        "{{title}} · {{used}}% usato · obiettivo {{target}} · rinnovo {{reset}}",
      windowSummaryNoTarget: "{{title}} · {{used}}% usato · rinnovo {{reset}}",
      snapshot: "Rilevato alle {{at}}",
      recommended: "Più quota settimanale residua: {{provider}}",
      recommendOwner: "Consigliato per il proprietario",
      recommendedOwner: "Consiglio interattivo proprietario: {{provider}}",
      evaluatedAt: "Valutato il",
      policy: "Politica di ritmo",
      reserve: "Riserva proprietario",
      reserveSummary: "{{percent}}% riserva",
      override: "Eccezione attiva",
      overrideActive: "{{mode}} fino a {{expiresAt}}",
      overrideNone: "Nessuna",
      status: "Stato",
      ceiling: "Tetto autonomo {{ceiling}}%",
      manageProviders: "Provider IA",
      managePolicy: "Impostazioni politica",
      overrideModes: {
        "free-today": "Libero oggi",
        "burn-until-reset": "Consuma fino al reset",
        pause: "In pausa",
      },
      reasons: {
        eligible: "Idoneo",
        paused: "In pausa",
        unknown: "Quota sconosciuta",
        exhausted: "Esaurito",
        reserve: "Riserva proprietario",
        pace: "Oltre il ritmo",
        source_weekly_budget: "Budget settimanale raggiunto",
      },
    },
    tags: {
      tasks: "Compiti",
    },
    run: {
      post: {
        standaloneNotice:
          "L’agente è stato eseguito in modalità autonoma. L’app non ha salvato una chat né registrato i dati di utilizzo per questa esecuzione.",
        title: "Avvia agente di programmazione",
        titleShort: "Agente di programmazione",
        dynamicTitle: "Agente di programmazione: {{prompt}}",
        description:
          "Avvia Claude Code, OpenCode, Codex o Antigravity. Riutilizza il nome per riprendere una sessione di Claude Code, Codex o Antigravity. interactiveMode=true apre un terminale.",
        fields: {
          name: {
            label: "Nome agente",
            description:
              "Nome persistente facoltativo (da 1 a 40 lettere, cifre, trattini o trattini bassi). Riusare il nome riprende la conversazione.",
          },
          prompt: {
            label: "Compito",
            description:
              "Il compito o la domanda da inviare all'agente. Indica percorsi file, contesto e verifiche attese.",
          },
          promptFile: {
            label: "File del compito",
            description:
              "Percorso del file di istruzioni relativo alla cartella corrente. Alternativa al testo diretto.",
          },
          provider: {
            label: "Provider",
            description:
              "CLI da usare: claude-code, open-code, codex o antigravity. Predefinito codex per nuovi agenti con nome, claude-code per esecuzioni senza nome.",
            options: {
              claudeCode: "Claude Code",
              openCode: "OpenCode",
              codex: "Codex",
              antigravity: "Antigravity CLI",
            },
          },
          model: {
            label: "Modello",
            description:
              "ID modello del provider. Lascia vuoto per il predefinito (Antigravity usa Gemini 4 Neon High, Codex usa gpt-6.2-sol).",
          },
          effort: {
            label: "Livello di ragionamento",
            description:
              "Livello di ragionamento per Codex o Antigravity (es. low, medium, high).",
          },
          sandbox: {
            label: "Sandbox Codex",
            description:
              "Isolamento file per Codex (read-only, workspace-write o danger-full-access).",
          },
          cwd: {
            label: "Cartella di lavoro",
            description:
              "Cartella in cui lavora l'agente. Predefinita la cartella corrente.",
          },
          fresh: {
            label: "Nuova conversazione",
            description:
              "Avvia una nuova conversazione invece di riprendere il thread salvato per questo nome.",
          },
          taskTitle: {
            label: "Titolo del compito",
            description:
              "Titolo breve per archiviare il compito. Generato automaticamente dal prompt se omesso.",
          },
          interactiveMode: {
            label: "Modalità interattiva",
            description:
              "false (PREDEFINITO): esegue senza interfaccia e restituisce l'output. true: apre una finestra terminale dal vivo e invia il risultato al termine.",
          },
          output: {
            label: "Output",
            description:
              "Risposta finale o stdout combinato dell'agente. Vuoto se il compito prosegue in background.",
          },
          durationMs: {
            label: "Durata (ms)",
            description: "Tempo totale di esecuzione del processo.",
          },
          threadId: {
            label: "ID conversazione",
            description:
              "ID salvato del thread o della sessione per riprendere un agente con nome.",
          },
          status: {
            label: "Stato",
            description: "Esito del turno dell'agente persistente.",
          },
          taskId: {
            label: "ID compito",
            description:
              "In modalità interattiva: ID di tracciamento. Il risultato viene recapitato automaticamente.",
          },
          hint: {
            label: "Indicazione",
            description:
              "Indicazione per l'IA su come verrà recapitato il risultato.",
          },
        },
        errors: {
          validation: {
            title: "Errore di convalida",
            description:
              "Parametri non validi. Controlla nome agente, compito e opzioni.",
          },
          unauthorized: {
            title: "Non autorizzato",
            description:
              "Accesso richiesto. Serve un account admin o il login CLI del provider.",
          },
          internal: {
            title: "Esecuzione non riuscita",
            description:
              "Il processo dell'agente non si è avviato o si è arrestato in modo imprevisto.",
          },
          binaryMissing: {
            title:
              "{{bin}} non è installato su questa istanza. Installalo o scegli un altro provider.",
            description:
              "Il binario CLI dell'agente non è stato trovato nel PATH di questo server.",
          },
          internalExitCode: {
            title: "Esecuzione non riuscita (uscita {{exitCode}})",
            description:
              "Il processo dell'agente è terminato con un codice diverso da zero.",
          },
          forbidden: {
            title: "Accesso negato",
            description:
              "Permessi insufficienti. Controlla le autorizzazioni del provider.",
          },
          notFound: {
            title: "Non trovato",
            description:
              "Agente, file del compito o cartella di lavoro non trovati.",
          },
          vibeCoderRedirect: {
            title: "Usa invece ai-run con vibe-coder",
            description:
              "L'agente di programmazione è impostato su vibe-coder. Usa lo strumento ai-run con la skill vibe-coder.",
          },
          network: {
            title: "Errore di rete",
            description: "Il provider o l'agente non è disponibile al momento.",
          },
          unknown: {
            title: "Errore sconosciuto",
            description:
              "Si è verificato un errore imprevisto durante l'esecuzione.",
          },
          unsaved: {
            title: "Modifiche non salvate",
            description: "Rilevato conflitto con modifiche non salvate.",
          },
          conflict: {
            title: "Conflitto",
            description:
              "Un altro agente è già in esecuzione con questo nome oppure la conversazione salvata usa un altro provider.",
          },
          detail: "Operazione dell'agente non riuscita: {{detail}}",
        },
        backButton: {
          label: "Indietro",
        },
        submitButton: {
          label: "Avvia",
          loadingText: "In corso...",
        },
        success: {
          title: "Agente completato",
          description:
            "L'agente ha completato l'esecuzione. Se l'output è vuoto, il risultato arriverà nel thread.",
        },
        widget: {
          runningBatch: "In corso...",
          runningInteractive: "Avvio della sessione terminale interattiva...",
          escalated:
            "In esecuzione in background. Il risultato verrà recapitato al termine.",
          taskIdLabel: "ID compito",
          outputLabel: "Output",
          interactiveSessionLaunched:
            "Sessione interattiva avviata nel terminale.",
          copyOutput: "Copia",
          copied: "Copiato!",
          interactive: "Interattivo",
          emptyPromptHint:
            "Inserisci un compito qui sotto per avviare l'agente",
          agentNamePlaceholder: "Nome agente (facoltativo)",
        },
      },
    },
    say: {
      post: {
        title: "Guida agente di programmazione",
        titleShort: "Guida agente",
        description:
          "Invia indicazioni a un agente in esecuzione. Codex e Antigravity le ricevono durante il turno. Se nessun turno può riceverle, e sempre con Claude Code, attendono il prossimo avvio con quel nome.",
        success: {
          title: "Messaggio consegnato",
          description: "Messaggio inviato all'agente in esecuzione.",
        },
        fields: {
          message: {
            label: "Messaggio",
            description: "Indicazione da inviare al turno in corso.",
          },
          messageFile: {
            label: "File del messaggio",
            description:
              "Percorso del file con il messaggio, relativo alla cartella corrente.",
          },
          queued: { label: "In coda per il prossimo turno" },
          delivered: {
            label: "Consegnato",
          },
        },
      },
    },
    interrupt: {
      post: {
        title: "Interrompi agente di programmazione",
        titleShort: "Interrompi agente",
        description:
          "Interrompi un turno attivo di Codex, Antigravity o Claude Code. Usa lo stesso nome per riprendere la conversazione.",
        success: {
          title: "Interruzione richiesta",
          description: "Segnale di interruzione elaborato per l'agente.",
        },
        fields: {
          interrupted: {
            label: "Interruzione inviata",
          },
          noInterrupt: {
            label: "Nessun turno attivo",
          },
        },
      },
    },
    list: {
      post: {
        title: "Elenca agenti di programmazione",
        titleShort: "Elenca agenti",
        description:
          "Elenca gli agenti attivi e salvati. Usa --name=<name> --lines=0 per recuperare l’ultima risposta finale senza il registro.",
        success: {
          title: "Agenti caricati",
          description: "Elenco degli agenti attivi e salvati pronto.",
        },
        fields: {
          summary: "{{name}} · {{provider}} · {{status}}",
          agents: {
            label: "Agenti",
          },
          noAgents: {
            label: "Nessun agente persistente per ora.",
          },
          lines: {
            label: "Righe del registro",
            description:
              "Imposta 0 e indica il nome dell’agente per ottenere l’ultima risposta finale senza il registro.",
          },
          tail: {
            label: "Registro recente",
          },
          emptyTail: {
            label: "Il registro è vuoto.",
          },
          lastMessage: {
            label: "Ultima risposta",
          },
          lastError: {
            label: "Ultimo errore",
          },
          startedAt: {
            label: "Avvio",
          },
          finishedAt: {
            label: "Fine",
          },
        },
      },
    },
  },
};
