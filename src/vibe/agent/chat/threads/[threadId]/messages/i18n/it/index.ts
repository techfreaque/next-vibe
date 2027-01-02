import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  messageRestore: {
    title: "Ripristina messaggio pubblico",
    description:
      "Ripristina un messaggio utente eliminato usando dati verificati e ricollega la risposta.",
    authorId: "ID originale dell’autore",
    authorName: "Nome pubblico originale dell’autore",
    createdAt: "Data e ora originali (ISO 8601)",
    parentId: "ID del messaggio precedente (vuoto se è il primo)",
    childId: "Risposta da ricollegare",
    attachmentId: "ID dell’immagine salvata (facoltativo)",
    auditReference: "Riferimento per l’audit",
    conflict:
      "Il thread, la risposta o l’immagine salvata non corrisponde più ai dati di ripristino.",
    failed: "Impossibile ripristinare il messaggio.",
    success: "Messaggio ripristinato",
  },
  attachmentModeration: {
    messageId: "ID del messaggio",
    removeImage: "Rimuovi immagine",
    imageRemoved: "Immagine rimossa dai moderatori",
    attachmentRemoved: "Allegato rimosso dai moderatori",
    illegal: "Contenuti illegali",
    sexualMinors: "Contenuti sessuali che coinvolgono minori",
    copyright: "Diritto d’autore",
    privacy: "Privacy",
    other: "Altro motivo",
    title: "Rimuovi allegati",
    description:
      "Elimina definitivamente i file allegati a un messaggio pubblico. Il messaggio e la conversazione vengono conservati.",
    attachment: "Allegato",
    all: "Tutti gli allegati",
    reason: "Motivo",
    note: "Nota (facoltativa, visibile nei dati del messaggio)",
    submit: "Rimuovi",
    submitting: "Rimozione in corso…",
    success: "Allegati rimossi",
    successDescription: "Gli allegati selezionati sono stati rimossi.",
    notFound: "Messaggio o allegato non trovato.",
    forbidden: "Non hai il permesso di moderare questo messaggio.",
    failed: "Impossibile rimuovere gli allegati.",
    canModerate: "Modera i messaggi pubblici",
  },
  category: "Chat",
  config: {
    folders: {
      private: "Chat private",
      shared: "Chat condivise",
      public: "Chat pubbliche",
      incognito: "Incognito Chats",
      background: "Filetti di sfondo",
      remote: "Chat remote",
    },
  },
  tags: {
    messages: "Messaggi",
  },
  generationProgress: {
    thinking: "Sto ragionando…",
    waitsForChoice: "In pausa. In attesa della tua scelta qui sotto.",
    notArrived:
      "Il tuo messaggio non è ancora arrivato. La connessione non risponde, continuiamo a provare.",
    receiving: "Risposta in arrivo…",
    spentSoFar: "Speso finora: {{cost}} crediti",
  },
  loadingOlderMessages: "Caricamento di messaggi vecchi...",
  loadingNewerMessages: "Caricamento di nuovi messaggi...",
  scrollUpForOlderMessages: "Scorrere per i messaggi più vecchi",
  showOlderMessages: "Mostra messaggi più vecchi",
  showNewerMessages: "Mostra nuovi messaggi",
  transcribing: "Trasgregazione audio...",
  uploadingAttachments: "Caricare i file...",
  attachmentNotStored:
    "Non più salvato su questo dispositivo (memoria del browser piena)",
  gapFill: {
    transcribingAudio: "Trasgregazione audio...",
    analyzingImage: "Analizzare l'immagine...",
    describingVideo: "Descrizione del video...",
    processingMedia: "Lavorazione dei media...",
    variantUsing: "via {{model}}",
    variantCost: "{{cost}} crediti",
    transcription: "Trascrizione",
    imageDescription: "Descrizione dell'immagine",
    videoDescription: "Descrizione del video",
    showTranscription: "Mostra trascrizione",
    hideTranscription: "Nascondi la trascrizione",
    showImageDescription: "Mostra la descrizione delle immagini",
    hideImageDescription: "Nascondi la descrizione dell'immagine",
    showVideoDescription: "Mostra la descrizione video",
    hideVideoDescription: "Nascondi la descrizione video",
  },
  errorCode: "Codice di errore",
  errorActions: {
    busyAfterOutput:
      "Il modello si è sovraccaricato durante la risposta. I progressi sono stati salvati. Seleziona Continua per riprendere da dove si è interrotto.",
    retry: "Riprova",
    tryAnotherModel: "Prova un altro modello",
    continue: "Continua",
    /** Sent as the user message when Continue is pressed */
    continuePrompt: "Continua",
    /** Sent instead when the turn ended right after tools: no replay */
    continueAfterToolsPrompt:
      "Hai chiuso l'ultimo turno subito dopo aver eseguito degli strumenti. I risultati sono salvati qui sopra. Non rieseguirli. Rispondi in base a quei risultati, poi passa al passo successivo.",
  },
  answerNotStarted: {
    label: "Risposta mai partita",
    hint: "Il tuo messaggio è salvato. Riprova per avviare la risposta.",
  },
  streamInterrupted: {
    label: "La generazione si è fermata",
    hint: "Risposta parziale salvata. Invia un nuovo messaggio per continuare.",
  },
  contentFiltered: {
    label: "Filtro contenuti del provider",
  },
  errorFeedback: {
    autoReported: "Errore segnalato automaticamente",
    helpFix: "Aiutaci a risolvere questo problema",
    autoContext: "[Rapporto di errore generato automaticamente]",
    errorLabel: "Errore",
    causeLabel: "Causa",
    userContextLabel: "Aggiungi più contesto qui (opzionale)",
    separator: "·",
  },
  compacting: {
    title: "Storia Compatta",
    loading: "Compattare la storia...",
    summarizing: "Conversazione summarizzante...",
  },
  get: {
    title: "Elenco messaggi filettati",
    titleShort: "Messaggi",
    description:
      "Legge una pagina di messaggi della chat, partendo dai più recenti. content è il testo della risposta, reasoning il ragionamento del modello che la precede.",
    pagination: {
      before: "Prima del messaggio con questo ID",
      after: "Dopo il messaggio con questo ID",
      limit: "Messaggi per pagina",
    },
    container: {
      title: "Messaggi",
      description: "Elenco dei messaggi filettati",
    },
    threadId: {
      label: "File ID",
      description: "ID del thread per recuperare i messaggi",
    },
    rootFolderId: {
      label: "Cartella di radice",
      description:
        "Cartella radice del thread. Le chat in incognito non vengono mai salvate sul server, quindi i loro messaggi non si possono elencare.",
    },
    leafMessageId: {
      label: "Messaggio di foglie ID",
      description: "Il messaggio della foglia di ramo attuale ID",
    },
    response: {
      title: "Risposta dei messaggi",
      description: "Elenco dei messaggi nel thread",
      messages: {
        message: {
          title: "Messaggio",
          id: {
            content: "Messaggio ID",
          },
          threadId: {
            content: "File ID",
          },
          role: {
            content: "Ruolo",
          },
          content: {
            content: "Contenuti",
          },
          parentId: {
            content: "Messaggio principale ID",
          },
          authorId: {
            content: "Autore ID",
          },
          isAI: {
            content: "È AI",
          },
          model: {
            content: "Modello",
          },
          skill: {
            content: "Skill",
          },
          tokens: {
            content: "Tokens",
          },
          sequenceId: {
            content: "Sequenza ID",
          },

          toolCalls: {
            content: "Chiamate degli strumenti",
          },
          createdAt: {
            content: "Creato a",
          },
          updatedAt: {
            content: "Aggiornato At",
          },
        },
      },
    },
    errors: {
      storedUnreadable: {
        title:
          "Il tuo browser al momento non riesce a leggere i messaggi salvati di questa chat. Prova a riavviarlo. Puoi continuare a scrivere qui: i vecchi messaggi non vengono sovrascritti.",
      },
      validation: {
        title: "Errore di convalida",
        description: "Parametri della richiesta non validi",
      },
      network: {
        title: "Errore di rete",
        description: "Non è possibile connettersi al server",
      },
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Devi essere connesso per visualizzare i messaggi",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non hai il permesso di visualizzare questi messaggi",
        incognitoNotAllowed:
          "La cronologia in incognito è salvata in locale. Apri la chat sul dispositivo e nell’app o nel browser dove l’hai avviata.",
      },
      notFound: {
        title: "Non trovato",
        description: "Conversazione non trovata",
      },
      server: {
        title: "Errore del server",
        description: "Si è verificato un errore del server interno",
        detail: "Errore del server: {{error}}",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
      conflict: {
        title: "Conflitto",
        description: "Si è verificato un conflitto",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Messaggi recuperati con successo",
    },
  },
  post: {
    title: "Crea un messaggio",
    titleShort: "Crea un messaggio",
    description: "Creare un nuovo messaggio in una chat thread",
    form: {
      title: "Nuovo messaggio",
      description: "Creare un messaggio nel thread",
    },
    sections: {
      message: {
        title: "Dettagli del messaggio",
        description: "Contenuto e impostazioni del messaggio",
      },
    },
    threadId: {
      label: "File ID",
      description: "ID del thread per aggiungere un messaggio a",
    },
    rootFolderId: {
      label: "Cartella di radice",
      description:
        "cartella radice del thread (utilizzato per il routing client)",
    },
    id: {
      label: "Messaggio ID",
      description: "Messaggio generato dal cliente ID",
    },
    content: {
      label: "Contenuti",
      description: "Contenuto del messaggio",
      placeholder: "Inserisci il contenuto del messaggio...",
    },
    role: {
      label: "Ruolo",
      description: "Messaggio (utente, assistente, sistema)",
    },
    parentId: {
      label: "Messaggio principale",
      description: "Messaggio principale ID per la ramificazione",
    },
    model: {
      label: "Modello",
      description: "Modello AI da usare per la risposta",
    },
    skill: {
      label: "Skill",
      description: "AI skill/persona per il messaggio",
    },
    metadata: {
      label: "Metadati",
      description: "Metadati del messaggio (allegati, token, ecc.)",
    },
    response: {
      title: "Messaggio creato",
      description: "Nuovi dettagli del messaggio creati",
      message: {
        title: "Messaggio",
        id: {
          content: "Messaggio ID",
        },
        threadId: {
          content: "File ID",
        },
        role: {
          content: "Ruolo",
        },
        content: {
          content: "Contenuti",
        },
        parentId: {
          content: "Messaggio principale ID",
        },
        createdAt: {
          content: "Creato a",
        },
        updatedAt: {
          content: "Aggiornato At",
        },
      },
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Dati di messaggio non valido forniti",
        parentNotFound: "Messaggio principale non trovato",
      },
      network: {
        title: "Errore di rete",
        description: "Non è possibile connettersi al server",
      },
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Devi essere connesso per creare messaggi",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non hai il permesso di creare messaggi",
        incognitoNotAllowed:
          "I thread in incognito non sono accessibili sul server",
      },
      notFound: {
        title: "Non trovato",
        description: "Conversazione non trovata",
      },
      server: {
        title: "Errore del server",
        description: "Si è verificato un errore del server interno",
        detail: "Errore del server: {{error}}",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
      conflict: {
        title: "Conflitto",
        description: "Si è verificato un conflitto",
      },
      createFailed: {
        title: "Non è riuscito a creare un messaggio",
        description:
          "Si è verificato un errore durante la creazione del messaggio",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Messaggio creato con successo",
    },
  },
  enums: {
    role: {
      user: "Utente",
      assistant: "Assistente aggiunto",
    },
  },
  debugView: {
    systemPromptTitle: "Prompt di sistema",
    copied: "Copiato!",
    systemMessageHint: "Messaggio di sistema (nascosto dagli utenti)",
    systemPromptLabel: "prompt del sistema · leader · cache",
    upcomingContextLabel: "prossimo contesto assistente · ultimo messaggio",
  },
  widget: {
    common: {
      send: "Invia",
      sending: "Invio in corso…",
      cancel: "Annulla",
      close: "Chiudi",
      copyButton: {
        copied: "Copiato!",
        copyFailed: "Copia bloccata",
        copyToClipboard: "Copia a clipboard",
        copyAsMarkdown: "Copia come Markdown",
        copyAsText: "Copia come testo normale",
      },
      viewModeToggle: {
        linearView: "Vista lineare",
        threadedView: "Vista filettata",
        flatView: "Vista piana",
        debugView: "Vista debug",
      },
      userMessageActions: {
        branch: "Dirama",
        retry: "Riprova",
        deleteMessage: "Cancella messaggio",
        cancelLoading: "Annulla carico",
        stopAudio: "Ferma l'audio",
        playAudio: "Riproduzione audio (crediti {{cost}})",
      },
      assistantMessageActions: {
        answerAsAI: "Risposta come AI",
        cancelLoading: "Annulla carico",
        stopAudio: "Ferma l'audio",
        playAudio: "Riproduzione audio (crediti {{cost}})",
        actualCostUsed: "Costo effettivo utilizzato",
        credits: "Crediti",
        creditsAcrossTurns: "crediti per più turni",
        tokens: "Tokens",
        tokensUsed: "Tokens utilizzati",
        inputTokens: "Input",
        outputTokens: "Produzione",
        cachedTokens: "In cache",
        cachedPercent: "{{percent}} % memorizzato",
        cachedPercentTitle:
          "Il {{percent}}% dei token in ingresso è stato servito dalla cache, riducendo i costi",
        cached: "cache",
        pipeline: "Pipeline",
        timeToFirstToken: "{{seconds}} s a prima token",
        timeToFirstTokenTitle: "Tempo di prima token",
        streamingTime: "streaming {{seconds}}",
        streamingTimeTitle: "Durata totale dello streaming",
        cacheWriteTokens: "Scritto da Cache",
        cacheWrite: "{{tokens}} scritto nella cache",
        cacheWriteTitle:
          "Token {{tokens}} scritti per memorizzare questa richiesta (a pagamento al tasso di scrittura della cache)",
        deleteMessage: "Cancella messaggio",
        upvote: "Votazioni",
        downvote: "Votazioni",
      },
      generatedMediaActions: {
        copy: "Copia",
        copied: "Copiato",
        download: "Scarica",
        showPrompt: "Mostra il prompt",
        hidePrompt: "Nascondi il prompt",
      },
    },
    messages: {
      assistant: "Assistente aggiunto",
      anonymous: "Anonimo",
      you: "Tu sei",
      edited: "modificato",
      branch: {
        previous: "Precedente ramo",
        next: "Prossimo ramo",
      },
      authorWithId: "{{name}} ({{id}})",
    },
    linearView: {
      answerModal: {
        title: "Risposta come AI",
        description: "Generare una risposta AI a questo messaggio",
        inputPlaceholder: "Aggiungi contesto per la AI...",
        confirmLabel: "Generazione",
      },
      retryModal: {
        title: "Rettifica con modello differente",
        description: "Rigenerare questa risposta con un modello diverso",
        confirmLabel: "Recuperare",
      },
    },
    threadedView: {
      replyModal: {
        title: "Rispondi",
        description: "Invia un messaggio in risposta a questo post",
        inputPlaceholder: "Scrivi la tua risposta...",
        confirmLabel: "Rispondi",
      },
      actions: {
        reply: "Rispondi",
        replyToMessage: "Rispondi a questo messaggio",
        branch: "Dirama",
        branchMessage: "Modifica &amp; branch",
        retry: "Riprova",
        retryWithDifferent: "Rettifica con modello differente",
        answerAsAI: "Risposta come AI",
        generateAIResponse: "Generare risposta AI",
        cancelLoading: "Annulla carico",
        stop: "Fermati.",
        stopAudio: "Ferma l'audio",
        playAudio: "Riproduzione audio (crediti {{cost}})",
        delete: "Elimina",
        deleteMessage: "Cancella messaggio",
        share: "Condividi",
        copyPermalink: "Copia permalink",
        upvote: "Votazioni",
        downvote: "Votazioni",
        play: "Gioca",
        cancel: "Annulla",
        parent: "Vai al genitore",
      },
      answerModal: {
        title: "Risposta come AI",
        description: "Generare una risposta AI a questo messaggio",
        inputPlaceholder: "Aggiungi contesto per la AI...",
        confirmLabel: "Generazione",
      },
      retryModal: {
        title: "Rettifica con modello differente",
        description: "Rigenerare questa risposta con un modello diverso",
        confirmLabel: "Recuperare",
      },
      anonymous: "Anonimo",
      assistantFallback: "Assistente aggiunto",
      userFallback: "Utente",
      youLabel: "Tu sei",
      authorWithId: "{{name}} ({{id}})",
      reply: "risposta",
      replies: "risposte",
      expandReplies: "Rispondenze",
      collapseReplies: "Risposte di errore",
      continueThread: "Continuare il thread ({{count}} {{replyText}})",
    },
    flatView: {
      replyModal: {
        title: "Rispondi",
        description: "Invia un messaggio in risposta a questo post",
        inputPlaceholder: "Scrivi la tua risposta...",
        confirmLabel: "Rispondi",
      },
      actions: {
        reply: "Rispondi",
        replyToMessage: "Rispondi a questo messaggio",
        branch: "Dirama",
        branchMessage: "Modifica &amp; branch",
        retry: "Riprova",
        retryWithDifferent: "Rettifica con modello differente",
        answerAsAI: "Risposta come AI",
        generateAIResponse: "Generare risposta AI",
        delete: "Elimina",
        deleteMessage: "Cancella messaggio",
        copyReference: "Copia di riferimento",
        upvote: "Votazioni",
        downvote: "Votazioni",
      },
      answerModal: {
        title: "Risposta come AI",
        description: "Generare una risposta AI a questo messaggio",
        inputPlaceholder: "Aggiungi contesto per la AI...",
        confirmLabel: "Generazione",
      },
      retryModal: {
        title: "Rettifica con modello differente",
        description: "Rigenerare questa risposta con un modello diverso",
        confirmLabel: "Recuperare",
      },
      anonymous: "Anonimo",
      assistantFallback: "Assistente aggiunto",
      youLabel: "Tu sei",
      replyingTo: "Rispondere a",
      replies: "Risposte:",
      clickToCopyRef: "Clicca per copiare il riferimento",
      postsById: "{{count}} messaggi di questo ID",
      idLabel: "ID: {{id}}",
    },
    debugView: {
      systemMessageHint: "Messaggio di sistema (nascosto dagli utenti)",
    },
    userProfile: {
      recentPosts: "Recenti messaggi",
      noPostsYet: "Nessun post",
      postCount: "{{count}} messaggi",
    },
    screenshot: {
      capture: "Cattura screenshot",
      capturing: "Catturare...",
    },
    shareDialog: {
      title: "Condividere il filo",
    },
    messageEditor: {
      filesMissingRetry:
        "Un file di questo messaggio non si è caricato. Se riprovi ora, il file non ci sarà.",
      filesMissing:
        "Un file di questo messaggio non si è caricato. Aggiungilo di nuovo, oppure invia ancora per continuare senza.",
      titles: {
        branch: "Modifica &amp; branch",
        reply: "Rispondi",
        cancel: "Annulla",
      },
      hint: {
        branch: "Modificare crea un nuovo ramo",
        reply: "Scrivi la tua risposta",
      },
    },
    input: {
      keyboardShortcuts: {
        press: "Rassegna",
        enter: "Inserisci",
        shiftEnter: "Shift+Enter",
        forNewLine: "per la nuova linea",
      },
    },
    voiceMode: {
      callMode: "Modalità di chiamata",
      callModeDescription: "AI risponderà con la voce",
      tapToRecord: "Toccare per registrare",
    },
    steps: {
      thinking: "Sta pensando",
      working: "Al lavoro",
      runningTool: "Usa {{tool}}",
      thoughtProcess: "Ragionamento",
      thoughtFor: "Ha pensato per {{duration}}",
      usedTools_one: "{{count}} strumento usato",
      usedTools_other: "{{count}} strumenti usati",
      usedToolsIn_one: "{{count}} strumento usato in {{duration}}",
      usedToolsIn_other: "{{count}} strumenti usati in {{duration}}",
      failed_one: "{{count}} non riuscito",
      failed_other: "{{count}} non riusciti",
      declined_one: "{{count}} rifiutato",
      declined_other: "{{count}} rifiutati",
      stopped_one: "{{count}} interrotto",
      stopped_other: "{{count}} interrotti",
      // What a run of tool calls did, by kind and plural form.
      results: {
        filesChecked: {
          one: "{{count}} file controllato",
          few: "{{count}} file controllati",
          other: "{{count}} file controllati",
        },
        findings: {
          one: "{{count}} punto segnalato",
          few: "{{count}} punti segnalati",
          other: "{{count}} punti segnalati",
        },
        filesChanged: {
          one: "{{count}} file modificato",
          few: "{{count}} file modificati",
          other: "{{count}} file modificati",
        },
        deleted: {
          one: "{{count}} elemento eliminato",
          few: "{{count}} elementi eliminati",
          other: "{{count}} elementi eliminati",
        },
        moved: {
          one: "{{count}} elemento spostato",
          few: "{{count}} elementi spostati",
          other: "{{count}} elementi spostati",
        },
        images: {
          one: "{{count}} immagine",
          few: "{{count}} immagini",
          other: "{{count}} immagini",
        },
        videos: {
          one: "{{count}} video",
          few: "{{count}} video",
          other: "{{count}} video",
        },
        tracks: {
          one: "{{count}} brano",
          few: "{{count}} brani",
          other: "{{count}} brani",
        },
        filesRead: {
          one: "{{count}} file letto",
          few: "{{count}} file letti",
          other: "{{count}} file letti",
        },
        pagesRead: {
          one: "{{count}} pagina letta",
          few: "{{count}} pagine lette",
          other: "{{count}} pagine lette",
        },
        searches: {
          one: "{{count}} ricerca",
          few: "{{count}} ricerche",
          other: "{{count}} ricerche",
        },
        codeRuns: {
          one: "{{count}} esecuzione di codice",
          few: "{{count}} esecuzioni di codice",
          other: "{{count}} esecuzioni di codice",
        },
      },
      done: "Fatto",
      show: "Mostra i passaggi",
      hide: "Nascondi i passaggi",
      durationSeconds: "{{seconds}} s",
      durationMinutes: "{{minutes}} min {{seconds}} s",
    },
    batchToolConfirmation: {
      title: "Confermare le chiamate degli strumenti batch",
    },
    queue: {
      badge: "In coda",
      cancelTooltip: "Rimuovere dalla coda e ripristinare l'ingresso",
      nextStep: "Il modello lo leggerà al prossimo passaggio",
      afterReply: "Parte dopo questa risposta",
      addedToReply: "Aggiunto alla risposta",
    },
  },
  flatView: {
    timestamp: {
      sun: "Sole",
      mon: "L'anno",
      tue: "Tue",
      wed: "Wed",
      thu: "Giorgia",
      fri: "Frigo.",
      sat: "Rasoio",
      format:
        "{{month}}/{{day}}/{{year}}({{dayName}}){{hours}}:{{mins}}:{{secs}}",
    },
  },
};
