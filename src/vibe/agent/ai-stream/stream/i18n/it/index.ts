// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/it";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  "claude-code": "Claude Code",
  codex: "Codex",
  antigravity: "Antigravity",
  "open-code": "OpenCode",
  inferenceAccess: {
    idTitle: "Verifica la tua identità con il fornitore",
    capTitle: "Hai raggiunto il limite di crediti del fornitore",
    idReason:
      "Sono state usate carte rubate per acquistare crediti. Il fornitore collegato deve verificare la tua identità prima di elaborare la richiesta.",
    capReason:
      "Per prevenire le frodi con carte rubate, il fornitore collegato limita per un periodo l’uso dei crediti. I crediti disponibili entro il limite non bastano per questa richiesta.",
    remaining: "Crediti ancora utilizzabili entro il limite: {{credits}}",
    unlocks: "Il limite scade il {{date}}",
    text: "{{details}}\n{{action}}\n{{url}}",
  },
  guestTerms: {
    before: "Inviando un messaggio, accetti le",
    link: "condizioni d’uso",
    after: ".",
  },
  category: "Agent",
  tags: {
    streaming: "Streaming",
    chat: "Chat",
    ai: "IA",
  },

  run: {
    task: {
      name: "AI Heartbeat",
      description:
        "Agente AI che controlla la salute del sistema, lavora attraverso i compiti e contatta l'uomo quando necessario",
    },
    post: {
      title: "Eseguire AI Agent",
      titleShort: "Agente di corsa",
      dynamicTitle: "AI Run {{suffix}}: {{prompt}}",
      description:
        "Delega un compito ad un agente AI specializzato e restituisci la sua risposta. Per creare o modificare abilità/persone AI, delegare sempre a skill='skill-creator' - non tentare mai da soli. Passo abilità + prompt; l'agente gestisce tutto il resto. Crediti consumati in base al modello.",
      container: {
        title: "Agente AI eseguire",
        description:
          "Configurare i pre-call e il prompt per l'esecuzione AI senza testa",
      },
      fields: {
        provider: {
          label: "Abbonamento personale",
          description:
            "Usa un abbonamento a cui hai effettuato l’accesso su questo computer invece dei crediti. Il nome del modello indica allora quello dell’abbonamento.",
        },
        cwd: {
          missing: "La cartella {{cwd}} non esiste.",
          label: "Cartella del progetto",
          description:
            "La cartella in cui lavora un agente con il tuo abbonamento. Vuoto: una cartella di lavoro separata. Un agente con un nome la conserva.",
        },
        sandbox: {
          label: "Cosa può fare",
          description:
            "Cosa può fare su questo computer un agente con il tuo abbonamento. Un agente con un nome conserva l’impostazione.",
          options: {
            readOnly: "Solo leggere",
            workspaceWrite: "Modificare i file della cartella",
            fullAccess: "Tutto su questo computer",
          },
        },
        effort: {
          label: "Sforzo di ragionamento",
          description:
            "Quanto pensa il modello prima di agire. Più sforzo richiede più tempo e consuma di più del tuo abbonamento.",
          options: {
            low: "Basso",
            medium: "Medio",
            high: "Alto",
            xhigh: "Molto alto",
            max: "Massimo",
            ultra: "Ultra",
          },
        },
        promptFile: {
          label: "Compito da un file",
          description:
            "Un file su questo computer con il compito, per esempio un brief lungo.",
          invalid: "Scrivi il compito o indica un file, non entrambi.",
        },
        interactiveMode: {
          opened:
            "{{cli}} è aperto in un terminale. Se la chiamata ha un’attività, il risultato arriva da solo.",
          label: "Apri in un terminale",
          description:
            "Apre l’agente in una finestra di terminale su questo computer, dove parli tu con lui.",
        },
        sessionName: "Nome della sessione",
        freshSession: "Avvia una nuova sessione",
        taskTitle: "Titolo dell’attività",
        favoriteId: {
          label: "ID preferito",
          description:
            "Slug di un favorito salvato (ad esempio 'thea-cheap'). Non una slitta di abilità. utilizzare il campo di abilità per questo. Carica abilità, modello e configurazione di strumento in un solo colpo. Priorità quando più set: modello > favoriteId > abilità.",
          placeholder: "thea-cheap",
        },
        model: {
          auto: "Automatico in base alla quota residua",
          label: "Modello (solo CLI)",
          description:
            "Superare la LLM direttamente. CLI solo. altre piattaforme utilizzano favoriteId o abilità invece. Veloce: claude-haiku-4,5, gemini-2,5-flash. Equilibrato: claude-sonnet-4.6, gpt-5. Potente: claude-opus-4.7. Gratis: qwen3_235b-free.",
        },
        skill: {
          label: "Skill",
          description:
            "Identificativo dell'abilità, per esempio 'thea' o 'thea__uncensored'. Per un preferito usa favoriteId. Definisce la personalità dell'IA e il prompt di sistema. Usa 'skill-creator' per creare o modificare abilità.",
          placeholder: "predefinito",
        },
        prompt: {
          label: "Prompt",
          description:
            "L'istruzione principale o la domanda per lo AI. Sii specifico - lo AI utilizzerà i risultati preCalls come contesto se fornito. Inserisci in questo testo i link ai file necessari.",
          placeholder: "Inserisci il tuo prompt...",
        },
        instructions: {
          label: "Istruzioni di sistema extra",
          description:
            "Istruzioni aggiuntive opzionali allegate al prompt del sistema. Utilizzare per limitare il formato, il tono o la lunghezza di uscita (ad esempio 'Sii conciso. JSON soltanto.').",
          placeholder: "Sii conciso. Un paragrafo max.",
        },
        preCalls: {
          label: "Pre-Calls",
          description:
            "Lo strumento chiama per eseguire prima del prompt. I risultati vengono iniettati come contesto. Utilizzare tool-help per scoprire gli strumenti disponibili e le loro arg.",
          routeId: {
            label: "Strumento ID",
            description:
              "Alias o nome completo strumento da chiamare (ad esempio 'web-search', ' agent_skills_GET '). Utilizzare tool-help per scoprire gli strumenti.",
            placeholder: "web-search",
          },
          args: {
            label: "Argomenti",
            description:
              'Argi a chiave piatta per lo strumento - unire urlPathParams e campi del corpo in un unico oggetto (ad esempio {"query": "ultimi notizie", "maxResults ": 5}).',
          },
        },
        availableTools: {
          label: "Consentito di eseguire",
          description:
            "Strumenti autorizzati all'esecuzione per questa corsa. [] = solo testo: nessuno strumento, il modello scrive soltanto (ideale per le bozze). Elenco = limita l'esecuzione a questi strumenti (più quelli fissati). Ometti o usa null per gli strumenti della skill o del preferito.",
          toolId: {
            label: "Strumento ID",
            description:
              "Strumenti alias o nome completo (ad esempio 'execute-tool', 'tool-help', 'web-search')",
          },
          requiresConfirmation: {
            label: "Richiede conferma",
            description:
              "Pausa per la conferma dell'utente prima di eseguire questo strumento",
          },
        },
        pinnedTools: {
          label: "In Context (il modello vede questi)",
          description:
            "Strumenti sempre caricati nel contesto del modello. Elenco = carica esattamente questi strumenti nel contesto (sempre eseguibili). Ometti o usa null per i predefiniti della skill o del preferito, oppure gli availableTools indicati.",
          toolId: {
            label: "Strumento ID",
            description:
              "Alias strumento o nome completo per caricare in contesto",
          },
          requiresConfirmation: {
            label: "Richiede conferma",
            description:
              "Se questo strumento richiede la conferma dell'utente prima dell'esecuzione",
          },
        },
        maxTurns: {
          label: "Max gira",
          description:
            "Numero massimo di passaggi del modello per questa esecuzione. Lascia vuoto per usare il limite delle impostazioni della chat.",
        },
        appendThreadId: {
          label: "Filo ID (continua)",
          description:
            "UUID di un filo esistente per continuare. Il nuovo messaggio è allegato a quella conversazione. Omettere di avviare un filo fresco.",
          placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
        },
        rootFolderId: {
          label: "Cartella di stoccaggio",
          description:
            "Dove salvare la conversazione. Valori: cron (In background, predefinito) raccoglie tutte le esecuzioni automatiche (Dreamer, Autopilot, attività pianificate). private è la tua cartella, shared quella del team, public la cartella pubblica, incognito non salva nulla.",
          placeholder: "cron",
          options: {
            background: "Sfondo",
            private: "Privato",
            shared: "Condividi",
            public: "Pubblico",
            incognito: "Incognito (senza deposito)",
          },
        },
        subFolderId: {
          label: "Sottocartella ID",
          description:
            "UUID opzionale di una sottocartella all'interno della cartella principale. Per l'organizzazione manuale solo - fare NOT passare questo quando si chiama ai-run programmaticamente o da strumenti AI. Lasciare vuoto in tutti i contesti automatizzati/agenti.",
          placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
        },
        excludeMemories: {
          label: "Esclusi i ricordi",
          description:
            "Saltare l'iniezione di memorie memorizzate in contesto. Utilizzare per bot pubblici o attività isolate. Predefinito: falso.",
        },
      },
      response: {
        text: "Il testo di risposta di AI (pensare a strisce). Null se il modello non ha prodotto uscita.",
        promptTokens: "Token prompt consumati (costo di ingresso)",
        memoryRun: "Riordino della memoria",
        completionTokens: "Token di completamento generato (costo di uscita)",
        creditCost:
          "Crediti a carico di questa corsa. Null per le corse di incognito.",
        threadId:
          "Filo UUID dove è stato memorizzato il run. Null se rootFolderId era 'incognito'. Utilizzare questo per continuare la conversazione tramite appendThreadId.",
        lastAiMessageId:
          "UUID del messaggio finale dell'assistente. Utile per ramificare o riferire la risposta.",
        threadTitle: "Titolo auto-generato per questo thread",
        threadCreatedAt: "Tempi di creazione filettatura (ISO 8601)",
        preCallResults: {
          title: "Risultati pre-call",
          routeId: "Strumento che è stato chiamato",
          succeeded: "Se la chiamata è riuscita",
          errorMessage: "Messaggio di errore se la chiamata non è riuscita",
        },
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Parametri non validi forniti",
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
          description: "Percorso o risorsa non trovata",
        },
        internal: {
          title: "Errore del server",
          description: "Errore del server interno durante l'esecuzione AI",
        },
        network: {
          title: "Errore di rete",
          description: "Errore di rete durante l'esecuzione AI",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
        unsaved: {
          title: "Modifiche non salvate",
          description: "Discussione di cambiamenti non risolti",
        },
        conflict: {
          title: "Conflitto",
          description: "I dati sono in conflitto",
        },
      },
      requireFavOrSkill:
        "Fornire almeno uno di: favoriteId, abilità o modello (solo CLI). Non può funzionare senza un modello risolvibile e abilità.",
      skillNotFound:
        "Lo skill '{{skill}}' non esiste. Puoi usare per esempio: {{skills}}. Lo strumento {{skillsTool}} li elenca tutti. Un preferito salvato va in favoriteId, non in skill.",
      success: {
        title: "AI Esegui completo",
        description: "L'agente AI ha completato con successo",
      },
      backButton: {
        label: "Indietro",
      },
    },
  },
  route: {
    debug: {
      userObject: "AI Stream Route: Oggetto dell'utente",
      extracted: "AI Stream Route: Valori estratti",
    },
    errors: {
      invalidJson: "Invalid JSON nel corpo di richiesta",
      invalidRequestData: "Dati di richiesta non validi ({{issue}})",
      nativeAgentLocalOnly:
        "{{model}} gira solo su questo computer, in una chat normale. Non è disponibile in incognito né tramite una connessione remota.",
      noNativeQuota:
        "Per nessun agente installato risulta una quota residua verificata. Aggiorna i dati di utilizzo o scegli un modello.",
      nativeAgentQuotaExhausted:
        "Il limite del tuo abbonamento per {{model}} è esaurito fino a {{resetsAt}}. Scegli un altro modello o aspetta il ripristino.",
      modelAdminOnly:
        "{{model}} non è disponibile sul tuo account. Scegli un altro modello.",
      unknownLinkedModel:
        "Per continuare, scegli un altro modello perché «{{model}}» non è riconosciuto.",
      modelUnavailableHere:
        "{{model}} al momento non è disponibile. Scegli un altro modello per continuare.",
      threadPostForbidden:
        "Nessun diritto di pubblicazione in questo thread. Avviare una nuova chat per continuare.",
      fileTypeNotAllowed: "Tipo di file non consentito: {{fileType}}",
      storedAttachmentUnavailable:
        "Un file allegato non è più disponibile. Allegalo di nuovo e invia.",
      uncensoredApiKeyMissing: "Uncensored.ai API chiave non configurata",
      openrouterApiKeyMissing: "OpenRouter API chiave non configurata",
      fileNotSaved:
        "Non è stato possibile salvare il file, quindi non è stato inviato nulla. Il tuo testo è ancora nel campo del messaggio.",
      messageNotSaved:
        "Non è stato possibile salvare il messaggio, quindi non è stato inviato nulla. Il tuo testo è ancora nel campo del messaggio. Riprova.",
      streamCreationFailed:
        "Non è riuscito a connettersi al servizio AI. Per favore, riprovate.",
      unknownError: "Si è verificato un errore",
      creditValidationFailed: "Non convalidare il saldo di credito",
      noIdentifier: "Nessun identificatore utente o lead fornito",
      insufficientCredits:
        "Crediti insufficienti. La richiesta costa {{cost}} e il tuo saldo è {{balance}}. Ricarica o scegli un modello più economico.",
      noResponseBody: "Nessun corpo di risposta ricevuto dal flusso",
      authenticationRequired:
        "Si prega di accedere per utilizzare cartelle persistenti. Utilizzare la modalità incognito per chat anonime.",
    },
  },
  words: "Solo il parlato",
  everything: "Ascolta tutto",
  post: {
    storedAttachments: {
      label: "Video e audio salvati",
      description: "Link dei file grandi già caricati in questa chat.",
    },
    attachmentAudioModes: {
      label: "Cosa ascoltare in ciascun file audio",
      description:
        "Segui l’ordine degli allegati. Lascia vuoto per ascoltare tutto.",
    },
    title: "AI Stream Chat",
    titleShort: "Chatta AI",
    description:
      "Stream AI -powered chat risposte utilizzando qualsiasi modello di chat (Claude, GPT, Gemini, Llama, e altro ancora). Supporta testo, voce, allegati di file e l'uso di strumenti agentic.",
    form: {
      title: "Configurazione di chat AI",
      description: "Configurare parametri e messaggi di chat AI",
    },
    operation: {
      label: "Operazione",
      description: "Tipo di operazione del messaggio per eseguire",
      options: {
        send: "Invia messaggio",
        retry: "Messaggio di riprovazione",
        edit: "Modifica messaggio",
        answerAsAi: "Risposta come AI",
      },
    },
    rootFolderId: {
      label: "Cartella di radice",
      description: "Contesto della cartella radice per il messaggio",
      options: {
        private: "Privato",
        shared: "Condividi",
        public: "Pubblico",
        incognito: "Incognito (senza deposito)",
        background: "Sfondo",
      },
    },
    subFolderId: {
      label: "Sottocartella",
      description: "Sottocartella opzionale all'interno della cartella radice",
    },
    threadId: {
      label: "File ID",
      description:
        "UUID del thread per inviare questo messaggio. Deve essere una UUID valida - creare un thread prima se non ne hai uno.",
    },
    userMessageId: {
      label: "Messaggio utente ID",
      description: "Messaggio utente generato dal cliente ID",
    },
    parentMessageId: {
      label: "Messaggio principale ID",
      description: "Messaggio principale ID per la ramificazione/threading",
    },
    replacesMessageIds: {
      label: "Messaggi sostituiti",
      description:
        "Messaggi non arrivati che questo sostituisce. Se arrivano in ritardo, restano senza risposta",
    },
    leafMessageId: {
      label: "Messaggio di foglie ID",
      description:
        "Il messaggio attuale della foglia di ramo ID - traccia ramo attivo senza contare su URL",
    },
    incognitoThreadTitle: {
      label: "Titolo del filo incentivo",
      description:
        "Titolo attuale del thread incognito - inviato dal client perché i filetti incognito non hanno una riga server",
    },
    incognitoThreadDescription: {
      label: "Incognito Thread Descrizione",
      description: "Descrizione attuale del filo incognito",
    },
    messageHistory: {
      label: "Storia del messaggio",
      description: "Storia del messaggio opzionale per la modalità incognito",
      item: {
        title: "Messaggio",
        description: "Messaggi di chat nella storia",
        role: {
          label: "Role",
        },
        content: {
          label: "Contenuti",
        },
        metadata: {
          toolCall: {
            toolName: {
              label: "Nome dello strumento",
            },
            args: {
              label: "Argomenti degli strumenti",
            },
            result: {
              label: "Risultato dello strumento",
            },
            error: {
              label: "Errore di strumento",
            },
            executionTime: {
              label: "Tempo di esecuzione (ms)",
            },
            creditsUsed: {
              label: "Crediti Usati",
            },
          },
        },
      },
    },
    content: {
      label: "Contenuto del messaggio",
      description: "Contenuto del messaggio da inviare",
      placeholder: "Inserisci il tuo messaggio...",
    },
    role: {
      label: "Role",
      description: "Ruolo del mittente del messaggio",
      options: {
        user: "Utente",
        assistant: "Assistente aggiunto",
        system: "Sistema",
        tool: "Strumento",
        error: "Errore",
      },
    },
    model: {
      label: "Modello",
      description: "Modello AI da utilizzare per la generazione",
    },
    skill: {
      label: "Skill",
      description:
        'Abilitare id o slug dalla lista delle competenze (opzionale slug__variant). Omettere o utilizzare "default" per nessuno. Gli ids sconosciuti ritornano al default.',
    },
    systemPrompt: {
      label: "Prompt di sistema",
      description: "Istruzioni di sistema opzionali",
      placeholder: "Inserire il prompt del sistema...",
      now: "ora",
      minutesAgo: "{{minutes}} m fa",
      hoursAgo: "{{hours}} h fa",
      daysAgo: "{{days}} d fa",
    },
    enableSearch: {
      label: "Abilita la ricerca Web",
      description:
        "Consentire a AI di cercare il web per le informazioni attuali",
    },
    timezone: {
      label: "Luogo di origine",
      description: "Timezone utente per i timestamp della cache-stable",
    },
    imageSize: {
      label: "Dimensioni immagine",
      description:
        "Dimensione dell'immagine generata (ad esempio quadrato, paesaggio, ritratto)",
    },
    imageQuality: {
      label: "Qualità dell'immagine",
      description:
        "Impostazione di qualità per l'immagine generata (standard o hd)",
    },
    musicDuration: {
      label: "Durata della musica",
      description: "Durata della clip audio generata",
    },
    favoriteConfig: {
      label: "Configurazione preferita",
      description:
        "Configurazione completa del favorito attivo - selezioni del modello, configurazione degli strumenti, impostazioni di contesto. null = nessun attivo preferito, uso abilità/di default del sistema.",
    },
    enabledToolIds: {
      label: "ID utensili abilitati",
      description:
        "Elenco degli ID degli strumenti AI per abilitare questa conversazione",
    },
    toolConfirmation: {
      label: "Conferma dello strumento",
      description: "Rispondenza degli strumenti da parte dell'utente",
      success: "Conferma dello strumento elaborata con successo",
      messageId: {
        label: "Messaggio ID",
        description: "ID del messaggio contenente la chiamata dello strumento",
      },
      confirmed: {
        label: "Confermato",
        description: "Se l'utente ha confermato l'esecuzione dello strumento",
      },
      updatedArgs: {
        label: "Argomenti aggiornati",
        description:
          "Argomenti aggiornati opzionali per la chiamata dello strumento",
      },
      errors: {
        messageNotFound: "Messaggio di strumento non trovato",
        toolCallMissing: "ToolCall metadati mancanti",
        toolNotFound: "Strumento non trovato",
      },
    },
    resumeToken: {
      label: "Riprendi il Token",
      description: "Token per il recupero di flussi interrotti",
    },
    voiceMode: {
      language: "Lingua della voce",
      label: "Modalità vocale",
      description: "Configurazione per l'interazione vocale",
      enabled: {
        label: "Abilitare la modalità vocale",
        description: "Abilitare l'interazione vocale con il testo a schermo",
      },
      voice: {
        label: "Voce",
        description:
          'Selezionare il tipo di voce per testo-speech. Passare "voces. MALE " per una voce maschile o "voices. FEMALE " (default) per una voce femminile.',
        male: "Voce maschile",
        female: "Voce femminile",
      },
    },
    audioInput: {
      language: "Lingua della registrazione",
      title: "Input audio",
      description: "Caricare file audio per la modalità voce a voce",
      file: {
        label: "File audio",
        description: "File audio per trascrivere e elaborare",
      },
    },
    attachments: {
      label: "Allegati file",
      description: "File allegati al messaggio (immagini, documenti, ecc.)",
    },
    executionContext: {
      label: "Contesto di esecuzione",
      description:
        "Come viene eseguito questo flusso: relè locale, remoto o inferenza-provider. Le richieste di chat normali utilizzano locale (default).",
    },
    response: {
      title: "Risposta in streaming",
      description: "AI - risposta di streaming generata",
      success: "Stream completato con successo",
      messageId: "Messaggio ID",
      threadId: "File ID",
      totalTokens: "Token totali utilizzati",
      finishReason: "Motivo di completamento",
      lastAiMessageContent: "Contenuto del messaggio finale AI",
      lastGeneratedMediaUrl: "Media generati URL",
      totalCreditsDeducted: "Crediti dedotti",
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Autenticazione necessaria per lo streaming AI",
      },
      validation: {
        title: "Errore di convalida",
        description: "Parametri di richiesta non valida forniti",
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
        description: "Errore di rete si è verificato durante lo streaming",
      },
      connectionGone: {
        title: "Connessione persa",
        description:
          "Il tuo messaggio non è arrivato: la connessione al server è caduta. Controlla internet e invialo di nuovo.",
      },
      serviceUnavailable: {
        title: "Istanza remota non disponibile",
        description:
          "L'istanza collegata che questo thread dipende da non può essere raggiunto",
      },
      forbidden: {
        title: "Accesso negato",
        description: "L'accesso allo streaming AI è vietato",
      },
      notFound: {
        title: "Non trovato",
        description: "AI non trovato",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description:
          "Ci sono cambiamenti non salvati che devono essere salvati prima",
      },
      conflict: {
        title: "Conflitto",
        description:
          "Il conflitto di dati si è verificato durante lo streaming",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Il flusso di AI generato con successo",
    },
  },
  enums: {
    role: {
      user: "Utente",
      assistant: "Assistente aggiunto",
      system: "Sistema",
    },
  },
  streamingErrors: {
    aiStream: {
      error: {
        apiKey: {
          missing: "Manca la chiave OpenAI API",
          invalid: "La chiave OpenAI API non è valida",
        },
        configuration: "Errore di configurazione di streaming AI",
        processing: "Elaborazione errori AI stream",
      },
    },
  },
  debugView: {
    systemPromptTitle: "Prompt di sistema",
    copied: "Copiato!",
  },
  errorTypes: {
    streamError: "Errore di streaming",
  },
  errorThread: {
    title: "Errore",
  },
  error: {
    title: "Errore di streaming",
  },
  info: {
    turnEndedAfterTools:
      "Il modello ha concluso il turno dopo aver usato gli strumenti. Seleziona «Continua» per iniziare un nuovo turno con i risultati salvati.",
    streamInterrupted:
      "La generazione e' stata fermata. La risposta parziale è stata salvata.",
    billingFailed:
      "Fermati: non potevamo addebitare crediti per questa risposta. Non c'era nulla da perdere - rimandare il tuo messaggio in un momento.",
    budgetExceeded:
      "Stopped: questo compito di sfondo ha raggiunto il suo tappo di credito. Alzare il berretto in Task Budget Caps per lasciare che continui.",
    taskWatchdog:
      "Fermato: il task watchdog ha concluso questa corsa perché ha superato il suo tempo, turno o limite di chiamata strumento.",
    turnOutputLimit:
      "La risposta ha raggiunto la lunghezza massima. Premi «Continua» per riprendere da dove si è interrotta.",
    turnStepLimit:
      "L’IA si è fermata dopo {{steps}} passaggi. Scrivi «Continua» per riprendere da dove si era fermata.",
    raiseTurnStepLimit: "Aumenta il limite nelle impostazioni della chat",
    turnCreditLimit:
      "L’IA si è fermata: questa risposta ha già speso {{used}} crediti (limite: {{limit}}). Scrivi «Continua» per riprendere da dove si era fermata.",
    raiseTurnCreditLimit:
      "Modifica il limite di crediti nelle impostazioni della chat",
    truncatedToolCall:
      "L’IA si è fermata: la sua chiamata a «{{tool}}» ha sbattuto due volte di fila contro il limite di output del modello ed è stata troncata, quindi non è stato salvato nulla. Scrivi «Continua» e lo scriverà in parti più piccole.",
    unavailableNextStep:
      "L'IA si è fermata prima del passo successivo: il controllo dei crediti non è andato a buon fine. Non si è perso nulla. Scrivi «continua» per riprendere da dove si era fermata.",
  },
  errors: {
    toolExecutionError:
      "Uno strumento non è riuscito a eseguire correttamente. Per favore, riprovate.",
    toolExecutionErrorDetail: "Errore dello strumento: {{error}}",
    toolExecutionFailed:
      "L'esecuzione degli strumenti è fallita. Per favore, riprovate.",
    toolDisabledByUser:
      "Questo strumento è stato disabilitato dall'utente. Non cercare di chiamarlo di nuovo.",
    userDeclinedTool: "L'esecuzione degli strumenti è stata annullata.",
    userRefusedTool:
      "Rifiutato. Non è stato eseguito né modificato nulla. Non riprovare se non viene chiesto espressamente.",
    streamError:
      "La risposta AI non è riuscita a completare. Per favore, riprovate.",
    pendingToolCall:
      "Uno strumento è ancora in esecuzione in background. Si prega di aspettare che si completa prima di continuare.",
    streamProcessingError:
      "Non è riuscito a elaborare la risposta AI. Per favore, riprovate.",
    timeout: "L’IA ha smesso di rispondere. Riprova.",
    providerFirstTokenTimeout:
      "{{model}} sta impiegando troppo tempo a rispondere in questo momento. Riprova o scegli un altro modello.",
    providerStallTimeout:
      "{{model}} ha smesso di rispondere. Riprova o scegli un altro modello.",
    providerStallTimeoutPartial:
      "{{model}} si è fermato a metà risposta. La risposta parziale è salvata: continuala, riprova o scegli un altro modello.",
    antigravityToolPermissionDenied:
      "Antigravity ha interrotto l’attività perché è stato negato il permesso a uno strumento.",
    noResponse: "Lo AI non ha generato una risposta. Per favore, riprovate.",
    creditBudgetReached:
      "Crediti esauriti. La risposta si è interrotta quando hai finito i crediti. Ricarica per continuare.",
    emptyAnswer:
      "Il modello si è concluso senza scrivere una risposta. Hai pagato solo ciò che il fornitore ha addebitato, nessuna tassa di piattaforma. Prova di nuovo o scegli un altro modello.",
    contentFiltered:
      "Questa risposta è stata bloccata dal filtro dei contenuti del fornitore. Prova un modello diverso.",
    contentFilteredByHost:
      "{{host}} ospita {{model}} e ha rifiutato questa richiesta in base alle proprie regole sui contenuti. Noi non filtriamo nulla. Questi modelli girano su altri provider e possono gestirla: {{models}}.",
    contentFilteredByHostRetry:
      "{{host}} ospita {{model}} e ha rifiutato questa richiesta in base alle proprie regole sui contenuti. Noi non filtriamo nulla. Riprova, riformula la richiesta o scegli un altro modello.",
    contextTooLong:
      "Troppo lungo per la finestra di contesto di questo modello. Accorcia il messaggio, avvia una nuova chat o scegli un modello con una finestra di contesto più ampia.",
    providerRequestTextFirewall:
      "Il firewall del fornitore ha bloccato il testo della richiesta.",
    providerRequestTooLarge:
      "La richiesta è troppo grande per questo provider. Accorcia la conversazione, rimuovi gli allegati più grandi o cambia modello.",
    providerInvalidImage:
      "Questo modello non è riuscito a leggere un’immagine nella chat. Caricala di nuovo in JPEG o PNG oppure avvia una nuova chat.",
    imageTooLarge:
      "L’immagine supera il limite di dimensioni del modello. Riducila e inviala di nuovo.",
    tooManyImages:
      "Questa chat contiene più immagini di quante il modello ne accetti per richiesta. Premi Continua: riceverà le più recenti come immagini e le più vecchie come descrizioni testuali.",
    malformedToolCall:
      "Il modello ha inviato una chiamata a uno strumento non valida, quindi non è stata eseguita. Premi Continua e riproverà.",
    providerDurationLimit:
      "Il fornitore interrompe ogni richiesta che supera la sua durata massima e questa risposta l'ha raggiunta. Il testo scritto finora è salvato. Premi Continua per completarla o chiedi una risposta più breve.",
    providerBusy:
      "Questo modello è sovraccaricato in questo momento. Riprovare in pochi secondi o scegliere un altro modello.",
    modelRetired:
      "Il modello {{model}} è stato ritirato. Scegli un altro modello per continuare.",
    modelUnavailable:
      "Attualmente non è disponibile il modello AI selezionato. Si prega di provare un modello diverso.",
    providerBillingUncertain:
      "Il fornitore ha interrotto la risposta senza confermare il costo della richiesta. Controlla i tuoi consumi prima di riprovare.",
    providerCreditsUnavailable:
      "Il fornitore di questo modello ha esaurito i crediti API. Scegli un altro modello per continuare.",
    providerAccountHeld:
      "{{model}} al momento non è disponibile. Scegli un altro modello o riprova più tardi. Non ti è stato addebitato nulla.",
    providerModelFamilyPaused:
      "Il nostro provider ha sospeso i modelli {{family}} fino al {{until}}. Scegli un altro modello per continuare. Non ti è stato addebitato nulla.",
    providerModelDown:
      "Il nostro provider segnala {{model}} come temporaneamente non disponibile. Potrebbe tornare dopo il {{until}}. Scegli un altro modello per continuare. Non ti è stato addebitato nulla.",
    rateLimitExceeded:
      "Troppe richieste. Per favore, aspetta un momento e riprova.",
    insufficientCredits:
      "Non bastano i crediti per completare questa richiesta.",
    balanceStoppedBeforeAnswer:
      "I crediti sono finiti prima della risposta. Per scriverla servono {{cost}} crediti, te ne restano {{balance}}. Ricarica o scegli un modello più economico, poi invia di nuovo.",
    balanceAnsweredEarly:
      "Il tuo saldo è quasi esaurito, quindi l'IA ha smesso di usare gli strumenti e ha risposto con quello che aveva già trovato. Ricarica, poi scrivi «Continua» per farla ripartire da lì.",
    connectionFailed:
      "Non è riuscito a connettersi al servizio AI. Si prega di controllare la connessione e riprovare.",
    upstreamConnectionClosed:
      "Il fornitore di IA si è fermato a metà risposta: ha perso la connessione o si è riavviato. Quello che è arrivato resta qui sopra. Riprova invia di nuovo la richiesta, oppure scegli un altro modello.",
    outputLimitBeforeAnswer:
      "Il modello ha raggiunto il limite di generazione prima di rispondere. Non ci sono commissioni di piattaforma sull’uso del modello. Accorcia la richiesta o scegli un altro modello.",
    outputLimitBeforeAnswerBilled:
      "Il modello ha esaurito il limite di output prima di rispondere. Questa richiesta ha consumato crediti. Accorcia il messaggio o cambia modello.",
    emptyAnswerBilled:
      "Il modello si è fermato prima di rispondere. Sono stati addebitati i passaggi completati. Riprova o scegli un altro modello.",
    emptyAnswerFree:
      "Il modello si è concluso senza scrivere una risposta. Non ti è stato addebitato nulla. Prova di nuovo o scegli un altro modello.",
    outputLimitBeforeAnswerFree:
      "Il modello ha raggiunto il limite di generazione prima di rispondere. Non ti è stato addebitato nulla. Accorcia la richiesta o scegli un altro modello.",
    reasoningBudgetExhausted:
      "Il modello ha consumato tutto il limite di output per ragionare e non ha scritto nessuna risposta. Riprova, chiedi una risposta più breve o scegli un modello con un limite di output più alto.",
    invalidRequest:
      "Richiesta non valida. Si prega di controllare il vostro input e riprovare.",
    compactingStreamError:
      "Limite di testo raggiunto - la conversazione è troppo lunga per compattazione automatica. Prova a ramificarsi da un messaggio precedente, passando a un modello con una finestra di contesto più grande, o regolando la finestra di contesto nelle impostazioni preferite.",
    compactingStreamErrorExpensive:
      "Limite di contesto raggiunto (token {{tokens}}). L'espansione della finestra di contesto è possibile, ma può essere costoso. Provare a ramificarsi da un messaggio precedente o modelli di commutazione prima.",
    compactingException:
      "Non è riuscito a una storia di conversazione compatta. Prova a ramificarsi da un punto precedente nella conversazione o passare a un modello diverso.",
    compactingRebuildFailed:
      "Non è riuscito a ricostruire la conversazione dopo la compattazione. Prova a rammentare da un messaggio precedente.",
    unexpectedError:
      "Si è verificato un errore inaspettato: {{error}}. Per favore, riprovate.",
  },
  modelRetiredNotice:
    "Il modello {{model}} è stato ritirato. Al suo posto c’è {{successor}}. La cronologia della chat resta disponibile.",
  headless: {
    errors: {
      // Thrown when runHeadlessAiStream() is called without a resolvable model+skill.
      // Either pass model+skill directly, or pass favoriteId pointing to a favorite
      // that has a MANUAL or FILTERS modelSelection (not SKILL_BASED with no skill).
      providerReason: "{{message}}: {{reason}}",
      unknownModel:
        "Questa installazione non ha un modello chiamato {{model}}. Disponibili con i tuoi abbonamenti: {{models}}.",
      missingModelOrSkill:
        "modello, abilità o provider richiesto - passare uno direttamente o fornire un favoriteId con una selezione di modelli risolvibile",
      favoriteNotFound:
        "Preferito non disponibile. Usa un preferito di questo account oppure rimuovi favoriteId e indica una skill o un modello.",
      ambiguousModel:
        "Fornire a EITHER un modello esplicito o un favorito/skill - non entrambi",
    },
  },
  providers: {
    uncensoredHandler: {
      errors: {
        apiError: "Errore Uncensored.ai API ({{status}}): {{errorText}}",
      },
    },
  },
  onboarding: {
    signin: {
      title: "Tieni la tua configurazione",
      subtitle: "Accedi una volta. Tutto quello che crei qui ti segue.",
      benefits: {
        sync: {
          title: "Sincronizzato su ogni dispositivo",
          body: "Il tuo compagno, gli specialisti e le chat su ogni dispositivo che usi.",
        },
        keep: {
          title: "Non perdi mai il tuo lavoro",
          body: "Da ospite la configurazione vive solo in questo browser. Accedi e resta tua.",
        },
        private: {
          title: "Privato per impostazione",
          body: "Decidi tu sui tuoi dati e sul livello di filtro. Sempre.",
        },
      },
      cta: "Accedi o crea un account",
      continueAsGuest: "Continua come ospite",
      note: "Puoi accedere più tardi dal menu, quando vuoi.",
    },
    setup: {
      title: "Configura la tua IA",
      subtitle:
        "Scegli con chi parli. Aggiungi specialisti se vuoi. Puoi cambiare tutto dopo.",
      arrivalTitle: "Inizia con {{skill}}",
      arrivalSubtitle:
        "{{skill}} risponde in questa chat. Il tuo compagno pensa al resto.",
      arrivalLabel: "La tua skill",
      arrivalBadge: "Inclusa",
      companionLabel: "Il tuo compagno",
      specialistsLabel: "Aggiungi specialisti",
      optional: "facoltativo",
      start: "Inizia a chattare",
      saving: "Configurazione...",
      failed:
        "Impossibile salvare la configurazione. Controlla la connessione e riprova.",
      retry: "Riprova",
      noProviderAvailable:
        "Nessun provider AI configurato. Aggiungi OPENROUTER_API_KEY o attiva Claude Code (CLAUDE_CODE_ENABLED=true) per continuare.",
    },
    usecases: {
      coding: "Codice e tech",
      research: "Ricerca e analisi",
      writing: "Scrittura e revisione",
      business: "Business e strategia",
      creative: "Creatività e storie",
      learning: "Studio",
      health: "Salute e carriera",
      controversial: "Pensiero libero",
      roleplay: "Giochi di ruolo e personaggi",
    },
  },
  mediaCompatibility: {
    attachmentBridge:
      "{{model}} può usare una descrizione degli allegati. Cambia modello per fargli leggere i file originali.",
    attachmentUnsupported: "{{model}} non può aprire questi allegati.",
    imageTool:
      "{{model}} può creare immagini con il generatore. Puoi anche passare a un modello per immagini.",
    imageUnsupported:
      "{{model}} non può creare immagini qui. Passa a un modello per immagini.",
    switchModel: "Passa a {{model}}",
    openImageGenerator: "Apri il generatore di immagini",
    providerMediaUnsupported:
      "Il fornitore non è riuscito a inviare gli allegati a questo modello. Cambia modello e riprova.",
  },
  input: {
    placeholder: "Invia un messaggio...",
    imagePlaceholder: "Descrivi un'immagine per generare...",
    audioPlaceholder: "Descrivere audio o musica per generare...",
    noPermission: "Non hai il permesso di postare qui",
    signInToPost: {
      title: "Account gratuito per scrivere",
      description:
        "Le discussioni pubbliche le legge chiunque. Per aprirne una o rispondere serve un account gratuito, e poi torni subito qui.",
    },
    noCredits: {
      title: "Crediti esauriti",
      addCredits: "Aggiungi crediti",
      description:
        "Hai esaurito i crediti. Ricarica per continuare a chattare.",
    },
    creditsLoadFailed: {
      title: "Impossibile caricare il saldo.",
      retry: "Riprova",
    },
    insufficientCredits: {
      title: "Crediti insufficienti (ne servono {{cost}}, ne hai {{balance}})",
      description: "Ricarica o scegli un modello più economico.",
    },
    noModel: {
      title: "Nessun modello selezionato",
      description: "Scegli un modello nella casella del messaggio e riprova.",
    },
    keyboardShortcuts: {
      enter: "Inserisci",
      toSend: "per l'invio",
      shiftEnter: "Shift+Enter",
      forNewLine: "per la nuova linea",
      ctrlV: "Ctrl+V",
      orPasteFiles: "o incollare file",
    },
    speechInput: {
      transcribing: "Transcribing...",
    },
    stopTask: "Interrompi {{name}}",
    attachments: {
      uploadFile: "File di aggancio",
      attachedFiles: "File allegati",
      addMore: "Aggiungi altro",
      removeFile: "Rimuovi {{name}}",
      unreadable:
        "Il browser non ha potuto leggere un allegato. Rimuovilo e seleziona di nuovo il file.",
      unreadableAtPick:
        "Il browser non è riuscito ad aprire il file. Selezionalo di nuovo o apri questa pagina nel tuo browser abituale.",
    },
  },
  outOfCredits: {
    dismiss: "Chiudi",
    dailyLimit: {
      title: "Limite gratuito di oggi raggiunto",
      requestTitle: "Il limite gratuito di oggi non basta per questo messaggio",
      whyRequest:
        "Per questo messaggio servono circa {{required}} crediti. Al momento puoi ancora usare {{remaining}} crediti gratuiti.",
      whyCaller:
        "I crediti gratuiti hanno un limite giornaliero per dispositivo e rete.",
      whyPool:
        "Tutti i visitatori condividono un limite giornaliero di crediti gratuiti, e quello di oggi è esaurito.",
      whyHighDemand:
        "Ora di punta: adesso l'uso gratuito è limitato a {{limit}} crediti al giorno. Il limite si azzera alle 00:00 UTC.",
      whyHighDemandRequest:
        "Ora di punta: adesso l'uso gratuito è limitato a {{limit}} crediti al giorno (si azzera alle 00:00 UTC). Per questo messaggio servono circa {{required}} crediti e oggi te ne restano {{remaining}}.",
      raiseGuest:
        "Con un account gratuito il tuo limite giornaliero sale a {{next}} crediti.",
      raiseAccount:
        "Con la newsletter il tuo limite giornaliero sale a {{next}} crediti.",
      poolExhaustedTitle: "La quota gratuita di oggi è esaurita",
      whyPoolExhausted:
        "Per l'alto traffico, la quota gratuita di oggi per tutta la piattaforma è esaurita. Non dipende dal tuo saldo. Si azzera alle 00:00 UTC. I piani a pagamento non sono coinvolti.",
      kept: "I tuoi {{balance}} crediti gratuiti restano tuoi e tornano attivi alle {{time}} ({{relative}}).",
      keptNoBalance:
        "I tuoi crediti gratuiti restano tuoi e tornano attivi alle {{time}} ({{relative}}).",
      lighterFits: "Il limite di oggi basta ancora per {{model}}.",
      pickLighter: "Scegli un modello più leggero",
      guestPlan:
        "Non vuoi aspettare? Per un piano serve un account gratuito. I crediti a pagamento funzionano subito.",
    },
    slotFull: {
      title: "Crediti gratuiti di nuovo alle {{time}}",
      description:
        "I crediti gratuiti di quest'ora sono finiti per tutti. Non dipende dal tuo saldo: la prossima ora inizia {{relative}}.",
      kept: "I tuoi {{balance}} crediti gratuiti restano tuoi.",
      backTitle: "I crediti gratuiti sono tornati",
      backDescription:
        "È appena iniziata una nuova ora. Invia di nuovo il messaggio.",
      pacedDescription:
        "I crediti gratuiti arrivano a scaglioni nel corso dell'ora e quello attuale è finito. Non dipende dal tuo saldo: il prossimo si apre {{relative}}.",
      pacedBackDescription:
        "Il nuovo scaglione è disponibile. Invia di nuovo il messaggio.",
      notify: "Avvisami via email",
      notifyBooked: "Fatto. Ti scriviamo alle {{time}}.",
      planLine:
        "Non vuoi aspettare? I crediti a pagamento non aspettano i limiti gratuiti.",
    },
    inFlight: {
      title: "Una risposta è ancora in corso",
      description:
        "I tuoi crediti gratuiti la stanno coprendo. Lasciala finire, poi invia di nuovo.",
    },
    guest: {
      title: "Crediti gratuiti esauriti",
      description:
        "Con un account gratuito hai {{signedIn}} crediti al mese, {{max}} con la newsletter. Dopo la registrazione torni subito qui.",
      privacy:
        "Email solo per l'accesso. Niente telefono, niente carta, nessun tracker di terze parti.",
      signUp: "Iscriviti gratis",
      haveAccount: "Hai già un account?",
      logIn: "Accedi",
    },
    member: {
      title: "Hai esaurito i crediti",
      shortTitle: "Crediti insufficienti per questo messaggio",
      shortDescription:
        "Hai {{balance}} crediti. Nelle chat lunghe ogni messaggio costa di più. Avvia una nuova chat, scegli un modello più economico o ricarica:",
      description:
        "I crediti gratuiti si rinnovano il {{date}}. Scegli un piano per continuare subito:",
      subscriberDescription:
        "I crediti del piano si rinnovano il {{date}}. Te ne servono prima? Ricarica o passa a un piano superiore:",
      orTopUp: "Oppure salta l'attesa:",
      newsletter: {
        title: "+ Crediti gratuiti {{bonus}} ogni mese",
        consent:
          "Iscriviti alla newsletter con {{email}}: notizie sui prodotti e nuovi modelli, cancella in qualsiasi momento. Prima e-mailremo un link di conferma.",
        claim: "Iscriviti per + {{bonus}} /mese",
        claiming: "Invio in corso…",
        pending:
          "Controllare {{email}} e fare clic sul link di conferma per sbloccare + crediti {{bonus}} / mese.",
      },
    },
  },
  imageGen: {
    sizeSquare: "Piazza (1024×1024)",
    sizeLandscape: "Paesaggio (1792×1024)",
    sizePortrait: "Ritratto (1024×1792)",
    qualityStandard: "Standard",
    qualityHD: "HD",
  },
  audioGen: {
    durationShort: "Breve (~8s)",
    durationMedium: "Medio (~15s)",
    durationLong: "Lungo (~30s)",
  },
  voiceMode: {
    unconfiguredTitle: "Voce non configurata",
    unconfiguredDescription:
      "Il testo-to-speech non è disponibile per questa abilità.",
    callMode: "Modalità di chiamata",
    callModeDescription: "AI risponderà con la voce",
    tapToRecord: "Toccare per registrare",
    tapToPlay: "Toccare per ascoltare la risposta",
    recording: {
      paused: "In pausa",
      resume: "Ripresa",
      pause: "Pause",
    },
    callOverlay: {
      listening: "Ascoltare...",
    },
    actions: {
      cancel: "Annulla",
      toInput: "Input",
      sendVoice: "Invia la voce",
      retry: "Riprova",
      download: "Scarica Audio",
      downloadHint:
        "Scaricare il file e collegarlo al tuo prossimo messaggio invece.",
    },
  },
  actions: {
    cancellingGeneration: "Cancelliere...",
    stopGeneration: "Fermati.",
    sendMessage: "Invia",
    openThread: "Aprire il filo",
  },
  toolsButton: {
    title: "Strumenti AI",
    tools: "Strumenti",
  },
  config: {
    folders: {
      private: "Privato",
      shared: "Condividi",
      public: "Pubblico",
      background: "Sfondo",
      incognito: "Incognito",
      remote: "Telecomando",
    },
  },
  models: { names: modelTranslations.names },
};
