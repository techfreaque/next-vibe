import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  components: {
    sidebar: {
      login: "Accedi",
      logout: "Esci",
    },
  },
  common: {
    newChat: "Nuova conversazione",
    newPrivateChat: "Conversazione privata",
    newSharedChat: "Conversazione condivisa",
    newPublicChat: "Conversazione pubblica",
    newIncognitoChat: "Conversazione in incognito",
    newPrivateFolder: "Nuova cartella privata",
    newSharedFolder: "Nuova cartella condivisa",
    newPublicFolder: "Nuova cartella pubblica",
    newIncognitoFolder: "Nuova cartella in incognito",
    createNewPrivateFolder: "Crea nuova cartella privata",
    createNewSharedFolder: "Crea nuova cartella condivisa",
    createNewPublicFolder: "Crea nuova cartella pubblica",
    createNewIncognitoFolder: "Crea nuova cartella in incognito",
    privateChats: "Thread privati",
    sharedChats: "Thread condivisi",
    publicChats: "Thread pubblici 1A",
    incognitoChats: "Thread in incognito",
    cronChats: "Thread in background",
    backgroundChats: "Background",
    remoteChats: "Remoto",
    search: "Cerca",
    delete: "Elimina",
    cancel: "Annulla",
    save: "Salva",
    send: "Invia",
    sending: "Invio in corso…",
    edit: "Modifica",
    settings: "Impostazioni",
    toggleSidebar: "Mostra o nascondi la barra laterale",
    lightMode: "Modalità chiara",
    darkMode: "Modalità scura",
    searchPlaceholder: "Cerca...",
    searchThreadsPlaceholder: "Cerca thread...",
    searchResults: "Risultati della ricerca ({{count}})",
    noChatsFound: "Nessuna chat trovata",
    noThreadsFound: "Nessun thread trovato",
    enableTTSAutoplay: "Abilita l'autoplay TTS",
    disableTTSAutoplay: "Disattiva l'autoplay TTS",
    closeSidebar: "Chiudi barra laterale",
    close: "Chiudi",
    showMore: "Mostra di più",
    showLess: "Mostra meno",
    viewFullThread: "Visualizza tutta la conversazione",
    viewAllThreads: "Visualizza tutti i thread",
    backToChat: "Torna alla chat",
    language: "Lingua",
    loginRequired:
      "Accedi per usare le cartelle persistenti. Usa la modalità in incognito per le chat anonime.",

    // Copy Button
    copyButton: {
      copyToClipboard: "Copia negli appunti",
      copied: "Copiato!",
      copyAsMarkdown: "Copia come Markdown",
      copyAsText: "Copia come testo",
    },

    // Assistant Message Actions
    assistantMessageActions: {
      stopAudio: "Ferma riproduzione audio",
      playAudio: "Riproduci audio (+{{cost}} crediti)",
      cancelLoading: "Annulla caricamento",
      answerAsAI: "Rispondi come modello IA",
      deleteMessage: "Elimina messaggio",
      actualCostUsed: "Crediti effettivi utilizzati per questo messaggio",
      tokensUsed: "Token totali utilizzati",
      credits: "crediti",
      tokens: "token",
    },

    // User Message Actions
    userMessageActions: {
      branch: "Dirama conversazione da qui",
      retry: "Riprova con un altro modello o un’altra skill",
      deleteMessage: "Elimina messaggio",
    },

    // View Mode Toggle
    viewModeToggle: {
      linearView: "Vista lineare (stile ChatGPT)",
      threadedView: "Vista a thread (stile Reddit/Discord)",
      flatView: "Vista piatta (stile 4chan)",
      debugView: "Vista debug (con prompt di sistema)",
    },

    // Search Modal
    searchModal: {
      searchAndCreate: "Cerca e crea",
      newChat: "Nuova chat",
      searchThreadsPlaceholder: "Cerca thread...",
      noThreadsFound: "Nessun thread trovato",
    },

    // Selector
    selector: {
      country: "Paese",
      language: "Lingua",
    },
  },

  aiTools: {
    modal: {
      title: "Strumenti IA",
      description:
        "Di solito non serve gestire gli strumenti. Quando l'aiuto è attivo, l'IA può chiamare qualsiasi strumento su richiesta. Fissa uno strumento qui solo se lo vuoi sempre nel contesto.",
      searchPlaceholder: "Cerca strumenti...",
      loading: "Caricamento strumenti...",
      noToolsFound: "Nessuno strumento corrisponde alla ricerca",
      noToolsAvailable: "Nessuno strumento IA disponibile",
      expandAll: "Espandi tutto",
      collapseAll: "Comprimi tutto",
      selectAll: "Seleziona tutto",
      deselectAll: "Deseleziona tutto",
      enableAll: "Abilita tutto",
      resetToDefault: "Ripristina predefiniti",
      stats: "{{enabled}} di {{total}} strumenti fissati",
      aliases: "Alias",
      requireConfirmation: "Richiedi conferma prima dell'uso",
      activeLabel: "fissato",
      enabledLabel: "consentito",
      totalLabel: "totale",
      activeTooltip:
        "Gli strumenti fissati sono sempre nel contesto. L'IA li vede a ogni turno",
      enabledTooltip:
        "Gli strumenti consentiti possono essere chiamati su richiesta quando l'aiuto è attivo",
      legendActive: "Sempre nel contesto (fissato)",
      legendConfirm: "Chiede conferma prima di eseguire",
      activeOn: "Fissato: sempre nel contesto. Clicca per rimuovere",
      activeOff:
        "Non fissato: l'IA può comunque chiamarlo su richiesta. Clicca per fissare",
      confirmOn: "Chiede conferma. Clicca per disattivare",
      confirmOff: "Esegue in automatico. Clicca per richiedere conferma",
    },
  },

  confirmations: {
    deleteMessage: "Vuoi eliminare questo messaggio?",
  },

  iconSelector: {
    tabs: {
      library: "Libreria icone",
      emoji: "Unicode/Emoji",
    },
    emojiTab: {
      label: "Inserisci il carattere emoji o unicode",
      placeholder: "🤖 o qualsiasi testo",
      apply: "Applica",
      currentIcon: "Icona attuale:",
      commonEmojis: "Emoji comuni:",
    },
  },

  createSkill: {
    title: "Crea una skill personalizzata",
    description:
      "Progetta la tua skill IA con personalità, competenze e comportamento su misura.",
    icon: "Icona",
    name: "Nome",
    namePlaceholder: "es. Revisore di codice",
    descriptionLabel: "Descrizione",
    descriptionPlaceholder: "Breve descrizione di cosa fa questa skill",
    category: "Categoria",
    selectCategory: "Seleziona una categoria",
    systemPrompt: "Prompt di sistema",
    systemPromptPlaceholder:
      "Definisci come deve comportarsi questa skill. Specifica personalità, competenze e stile di risposta.",
    voice: "Voce",
    voicePlaceholder: "Scegli una voce per la sintesi vocale",
    create: "Crea skill",
    creating: "Creazione in corso...",
    charCount: "{{current}} / {{max}}",
    errors: {
      nameRequired: "Inserisci un nome",
      descriptionRequired: "Inserisci una descrizione",
      systemPromptRequired: "Inserisci un prompt di sistema",
      createFailed: "Impossibile creare la skill. Riprova.",
    },
  },

  voice: {
    male: "Maschio",
    female: "Femmina",
  },

  editSkill: {
    title: "Modifica come skill personalizzata",
    description:
      "Crea una skill personalizzata partendo da questa. Puoi modificare qualsiasi impostazione.",
    loginRequired:
      "Accedi per creare e modificare skill personalizzate. Le skill personalizzate vengono salvate sul tuo account.",
    name: "Nome",
    namePlaceholder: "Nome della skill personalizzata",
    descriptionLabel: "Descrizione",
    descriptionPlaceholder: "Cosa fa questa skill?",
    category: "Categoria",
    icon: "Icona",
    voice: "Voce",
    voicePlaceholder: "Seleziona la voce",
    preferredModel: "Modello preferito",
    preferredModelPlaceholder: "Modello preferito opzionale",
    systemPrompt: "Prompt di sistema",
    systemPromptPlaceholder: "Definisci il comportamento della skill...",
    save: "Salva come personalizzata",
    saveAsCopy: "Salva come copia",
    saving: "Creazione in corso...",
    cancel: "Annulla",
    login: "Accedi per modificare",
    signup: "Registrati per modificare",
  },

  userProfile: {
    postCount: "{{count}} post",
    postCount_other: "{{count}} post",
    recentPosts: "Post recenti",
    noPostsYet: "Ancora nessun post",

    // Flat Message View
    flatMessageView: {
      deleteThisMessage: "Elimina questo messaggio",
    },
  },
  credits: {
    balance: "Crediti",
    credit: "{{count}} credito",
    credits: "{{count}} crediti",
    freeCredit: "{{count}} credito gratuito",
    freeCredits: "{{count}} crediti gratuiti",
    expiringCredit: "{{count}} credito in scadenza",
    expiringCredits: "{{count}} crediti in scadenza",
    permanentCredit: "{{count}} credito permanente",
    permanentCredits: "{{count}} crediti permanenti",
    expiresOn: "Scade {{date}}",
    expiresAt: "Scade",
    buyMore: "Acquista crediti",
    viewDetails: "Dettagli",
    breakdown: "Dettaglio crediti",
    approximateCost:
      "Costo approssimativo basato su {{inputTokens}} token in ingresso e {{outputTokens}} in uscita. Il costo reale può variare.",
    navigation: {
      profile: "Profilo",
      subscription: "Abbonamento e crediti",
      referral: "Programma inviti",
      about: "Chi siamo",
      help: "Aiuto",
    },
  },
  actions: {
    newChatInFolder: "Nuova chat nella cartella",
    newFolder: "Nuova cartella",
    deleteFolder: "Elimina cartella",
    deleteMessage: "Elimina messaggio",
    deleteThisMessage: "Elimina questo messaggio",
    searchEnabled: "Ricerca abilitata",
    searchDisabled: "Ricerca disattivata",
    answerAsAI: "Rispondi come modello IA",
    retry: "Riprova con un altro modello o un’altra skill",
    branch: "Dirama conversazione da qui",
    editMessage: "Modifica messaggio",
    stopAudio: "Ferma riproduzione audio",
    playAudio: "Riproduci audio",
    copyContent: "Copia negli appunti",
    rename: "Rinomina",
    pin: "Fissa in alto",
    unpin: "Rimuovi dall’alto",
    archive: "Archivia",
    unarchive: "Ripristina dall’archivio",
    moveToFolder: "Sposta nella cartella",
    unfiled: "Senza cartella",
    noFoldersAvailable: "Nessuna cartella disponibile",
    stopGeneration: "Ferma generazione",
    cancellingGeneration: "Annullamento...",
    sendMessage: "Invia messaggio",
    shareThread: "Condividi la conversazione",
    manageSharing: "Gestisci condivisione",
  },
  chatInterface: {
    chatPrefix: "chat",
    chatConversation: "chat-conversation",
  },
  input: {
    placeholder: "Scrivi un messaggio...",
    imagePlaceholder: "Descrivi l'immagine che vuoi generare...",
    audioPlaceholder: "Descrivi la musica o il suono per generare...",
    noPermission: "Non hai il permesso di inviare messaggi",
    noPostPermission:
      "Non hai il permesso di inviare messaggi in questo thread",
    noCreateThreadPermission:
      "Non hai il permesso di creare thread in questa cartella",
    noCreateThreadPermissionInRootFolder:
      "Non hai il permesso di creare thread in questa cartella. Accedi o scegli una sottocartella.",
    keyboardShortcuts: {
      press: "Premi",
      enter: "Invio",
      toSend: "per inviare",
      shiftEnter: "Shift+Enter",
      forNewLine: "per andare a capo",
      ctrlV: "Ctrl+V",
      pasteFilesSeparator: "·",
      orPasteFiles: "per incollare i file",
    },
    speechInput: {
      stopRecording: "Ferma registrazione",
      processing: "Elaborazione in corso…",
      startVoiceInput: "Avvia input vocale (+{{cost}} crediti/min)",
      recordingClickToStop: "Registrazione... Clicca per fermare",
      transcribing: "Trascrizione in corso...",
    },
    attachments: {
      uploadFile: "Allega file",
      attachedFiles: "File allegati",
      addMore: "Aggiungi altro",
      removeFile: "Rimuovi file",
      fileTooLarge: "Il file è troppo grande (max 10 MB)",
      invalidFileType: "Tipo di file non valido",
      uploadError: "Impossibile caricare il file",
    },
  },
  imageGen: {
    sizeSquare: "Quadrato 1024×1024",
    sizeLandscape: "Orizzontale 1792×1024",
    sizePortrait: "Verticale 1024×1792",
    qualityStandard: "Standard",
    qualityHD: "HD",
  },
  audioGen: {
    durationShort: "~8 s",
    durationMedium: "~20 s",
    durationLong: "~30 s",
  },
  modelSelector: {
    placeholder: "Seleziona modello",
    addNewLabel: "Aggiungi modello personalizzato",
    costFree: "Gratis",
    costCredits: "{{count}} credito/msg",
    costCreditsPlural: "{{count}} crediti/msg",
    tooltip: "{{provider}}: {{name}} ({{cost}})",
    // New hybrid mode translations
    whatDoYouNeed: "Di cosa hai bisogno?",
    tuneIt: "Personalizza",
    recommended: "Consigliato",
    alsoGood: "Ottima alternativa",
    helpMeChoose: "Aiutami a scegliere",
    useThis: "Usa questo",
    quality: "Qualità",
    speedLabel: "Velocità",
    // Task pills
    tasks: {
      code: "Codice",
      write: "Scrivi",
      chat: "Chat",
      think: "Ragiona",
      create: "Crea",
      unfiltered: "Senza censura",
    },
    // Tuning toggles
    effort: "Sforzo",
    "effort.simple": "Semplice",
    "effort.regular": "Regolare",
    "effort.complex": "Complesso",
    speed: "Velocità",
    "speed.fast": "Rapido",
    "speed.balanced": "Bilanciato",
    "speed.thorough": "Approfondito",
    content: "Contenuti",
    "content.normal": "Normale",
    "content.sensitive": "Sensibile",
    "content.adult": "Adulto",
    // Wizard mode
    wizard: {
      title: "Aiutami a scegliere",
      whatWorking: "A cosa stai lavorando?",
      contentType: "Include contenuti per adulti?",
      whatMatters: "Cosa conta di più per te?",
      hereIsMyPick: "Ecco il mio consiglio:",
      options: {
        code: "Scrivere codice",
        write: "Scrivere testo o contenuto",
        chat: "Solo chattare o fare domande",
        think: "Qualcosa che ha bisogno di un pensiero profondo",
        create: "Lavoro creativo",
        unfiltered: "Senza censura / contenuti per adulti",
        safeContent: "Tienilo sicuro (modelli standard)",
        adultContent: "Sì, contenuti per adulti (modelli senza censura)",
        speed: "Velocità",
        speedDesc: "Voglio risposte rapide",
        cost: "Costo",
        costDesc: "Tienilo economico o gratis",
        quality: "Qualità",
        qualityDesc: "Dammi il miglior output",
        balanced: "Bilanciato",
        balancedDesc: "Un po' di tutto",
      },
    },
    addDialog: {
      title: "Aggiungi modello personalizzato",
      fields: {
        modelName: {
          label: "Nome del modello",
          placeholder: "es. GPT-4 Turbo",
        },
        provider: {
          label: "Fornitore",
          placeholder: "es. OpenAI",
        },
        apiDocs: {
          label: "URL documentazione API",
        },
        modelId: {
          label: "ID modello",
          placeholder: "es. gpt-4-turbo",
        },
      },
      cancel: "Annulla",
      add: "Aggiungi modello",
    },
  },
  characterSelector: {
    placeholder: "Seleziona skill",
    addNewLabel: "Crea una skill personalizzata",
    defaultIcon: "✨",
    grouping: {
      bySource: "Per origine",
      byCategory: "Per categoria",
      sourceLabels: {
        builtIn: "Integrate",
        my: "Le mie skill",
        community: "Community",
      },
      sourceIcons: {
        builtIn: "🏢",
        my: "👤",
        community: "🌐",
      },
      defaultCategory: "Generale",
      defaultCategoryIcon: "🤖",
    },
    addCategoryDialog: {
      title: "Crea categoria",
      fields: {
        name: {
          label: "Nome della categoria",
          placeholder: "es. Business, Gaming, ecc.",
        },
        icon: {
          label: "Icona (Emoji)",
          placeholder: "📁",
        },
      },
      cancel: "Annulla",
      create: "Crea",
    },
    addDialog: {
      title: "Crea una skill personalizzata",
      createCategory: "+ Nuova categoria",
      fields: {
        name: {
          label: "Nome",
          placeholder: "es. Revisore di codice",
        },
        icon: {
          label: "Icona (emoji)",
          placeholder: "✨",
        },
        description: {
          label: "Descrizione",
          placeholder: "Breve descrizione della skill",
        },
        systemPrompt: {
          label: "Prompt di sistema",
          placeholder: "Sei un...",
        },
        category: {
          label: "Categoria",
        },
        suggestedPrompts: {
          label: "Prompt suggeriti (opzionale)",
          description: "Aggiungi fino a 4 prompt suggeriti per questa skill",
          placeholder: "Prompt {{number}}",
        },
      },
      cancel: "Annulla",
      create: "Crea skill",
    },
  },
  toolsButton: {
    title: "Configura strumenti IA",
    tools: "Strumenti",
  },
  combinedSelector: {
    tabs: {
      quick: "Rapido",
      skill: "Skill",
      model: "Modello",
    },
    current: "Attuale",
    favoriteSkills: "Skill preferite",
    favoriteModels: "Modelli preferiti",
    showAll: "Mostra tutto",
    selectModel: "Seleziona modello",
    forSkill: "per {{character}}",
    recommended: "Consigliato",
    favorites: "Preferiti",
    all: "Tutti",
    noFavorites: "Nessun preferito ancora. Aggiungine qualcuno con la stella.",
    noModels: "Nessun modello disponibile",
    filteredBySkill:
      "Mostrati {{compatible}} di {{total}} modelli (filtrati per skill)",
    selectSkill: "Seleziona skill",
    allSkills: "Tutti",
  },
  selector: {
    noResults: "Nessun risultato",
    tabs: {
      quick: "Rapido",
      characters: "Skill",
      build: "Configura",
      favorites: "I miei preferiti",
      browse: "Sfoglia skill",
    },
    tiers: {
      quick: "Rapido",
      smart: "Intelligente",
      best: "Migliore",
    },
    price: {
      free: "GRATIS",
      smart: "3-8cr",
      best: "10-20cr",
    },
    content: "Contenuti",
    contentLevels: {
      safe: "Sicuro",
      open: "Aperto",
      unlim: "Senza filtri",
    },
    free: "Gratis",
    favorites: "Preferiti",
    suggested: "Suggerito",
    noFavorites: "Ancora nessun preferito",
    noFavoritesHint: "Salva le tue skill abituali per un accesso rapido",
    browseAllSkills: "Sfoglia tutte le skill...",
    customSetup: "Configurazione personalizzata...",
    selectSkill: "Seleziona skill",
    modelCreditDisplay: {
      tokenBased: {
        header: "Costo per messaggio",
        costRangeLabel: "Intervallo tipico:",
        costRangeValue: "Da {{min}} a {{max}} crediti",
        examplesLabel: "Esempi:",
        examples: {
          short: "Conversazione breve",
          medium: "Conversazione media",
          long: "Conversazione lunga",
        },
        triggersCompacting: "⚡ Avvia la sintesi",
        tokensCount: "{{count}} token",
        explanation:
          "L'IA elabora tutta la cronologia della conversazione a ogni messaggio. Le conversazioni più lunghe costano di più perché c'è più contesto da elaborare.",
        compactingLabel: "✨ Sintesi automatica:",
        compactingExplanation:
          " A {{threshold}} token riassumiamo i messaggi più vecchi per ridurre i costi e mantenere il contesto.",
      },
      fixed: {
        title: "Prezzi per {{model}}",
        freeDescription: "Questo modello è gratuito e non consuma crediti.",
        fixedDescription:
          "Il modello ha un costo fisso per messaggio, a prescindere dalla lunghezza.",
        costPerMessage: "Costo per messaggio:",
        freeExplanation: "Usa questo modello gratis e senza limiti.",
        freeHighlight: "Provalo e fai tutti gli esperimenti che vuoi.",
        simpleLabel: "Prezzo fisso:",
        simpleExplanation:
          " Tutti i messaggi costano uguale, brevi o lunghi. Non serve contare i token.",
      },
      creditValue: "1 credito = {{value}}",
    },
    all: "Tutti",
    buildMode: "Modalità configurazione",
    forSkill: "per {{character}}",
    intelligence: "Intelligenza",
    contentLevel: "Livello di contenuto",
    speed: "Velocità",
    any: "Qualsiasi",
    result: "Risultato",
    bestMatch: "Migliore scelta per le tue impostazioni",
    useRecommended: "Usa consigliato: {{model}}",
    filteredBySettings: "Mostrati {{filtered}} di {{total}} modelli",
    recommended: "Consigliato",
    noModels: "Nessun modello corrisponde ai filtri",
    currentConfig: "Stai chattando con",
    switchModel: "Cambia modello",
    keepsConversation: "(mantiene la conversazione)",
    switchSkill: "Cambia skill",
    startsNewChat: "(avvia una nuova chat)",
    start: "Avvia",
    addFav: "Aggiungi",
    searchSkills: "Cerca skill...",
    noSkillsFound: "Nessuna skill trovata",
    createCustom: "Crea skill personalizzata",
    skill: "Skill",
    savePreset: "Salva",
    perMessage: "per messaggio",
    compatibleModels: "{{count}} modelli compatibili",
    categories: {
      companions: "Compagni",
      assistants: "Assistenti",
      coding: "Programmazione",
      creative: "Creativo",
      writing: "Scrittura",
      roleplay: "Gioco di ruolo",
      analysis: "Analisi",
      education: "Istruzione",
      controversial: "Controverso",
      custom: "Personalizzato",
    },
    // v20 additions
    active: "Attivo",
    addFavorite: "Aggiungi preferito",
    settings: "Impostazioni",
    noModel: "Nessun modello selezionato",
    model: "Modello",
    autoSelect: "Selezione basata sui filtri",
    manualSelect: "Scegli manualmente...",
    best: "MIGLIORE",
    bestForFilter: "Ideale per questo filtro",
    setupRequired: "Configurazione necessaria",
    providerUnconfigured: "Chiave API del fornitore non configurata",
    addEnvKey: "Aggiungi a .env",
    noMatchingModels: "Nessun modello corrisponde ai filtri",
    noModelsWarning:
      "Nessun modello corrisponde a questi filtri. Modifica le impostazioni per continuare.",
    allModelsCount: "{{count}} modelli disponibili",
    filteredModelsCount: "{{count}} modelli corrispondenti",
    showAllModels: "Mostra tutti i {{count}} modelli",
    showFiltered: "Mostra solo i risultati filtrati",
    showLegacyModels_one: "Mostra {{count}} modello precedente",
    showLegacyModels_other: "Mostra {{count}} modelli precedenti",
    applyChanges: "Applica modifiche",
    thisChatOnly: "Solo questa chat (temporanea)",
    saveToPreset: 'Salva in "{{name}}"',
    saveAsNew: "Salva come nuovo preferito...",
    cancel: "Annulla",
    apply: "Applica",
    contentFilter: "Contenuti",
    maxPrice: "Prezzo massimo",
    creditsExact: "{{cost}} crediti",
    creditsSingle: "1 credito",
    searchResults: "{{count}} risultati",
    defaults: "Predefiniti",
    customize: "Personalizza",
    addWithDefaults: "Aggiungi con predefiniti",
    seeAll: "Vedi tutto",
    back: "Indietro",
    use: "Usa",
    editSettings: "Modifica impostazioni",
    editModelSettings: "Modifica impostazioni modello",
    modelOnly: "Solo modello",
    yourSetups: "Le tue configurazioni",
    setup: "Configurazione iniziale",
    delete: "Elimina",
    editSkill: "Modifica come skill personalizzata",
    switchSkillBtn: "Cambia skill",
    editSkillBtn: "Modifica skill",
    autoSelectedModel: "In base ai filtri:",
    manualSelectedModel: "Selezionato:",
    skillSelectedModel: "Modello della skill:",
    selectModelBelow: "Seleziona un modello qui sotto",
    chooseYourPath: "Scegli il tuo percorso",
    twoWaysToChat: "Due modi flessibili per iniziare a chattare",
    directModels: "Accesso diretto ai modelli",
    directModelsDesc:
      "Configura i filtri o scegli manualmente tra {{count}} modelli. Controllo completo sulla selezione IA.",
    skillPresets: "Preset di skill",
    characterPresetsDesc:
      "Scegli una skill qui sotto. Ognuna ha impostazioni ottimizzate che puoi personalizzare quando vuoi.",
    startWithDirectModels: "Inizia con i modelli diretti",
    orBrowsePresets: "Oppure sfoglia i preset di skill qui sotto",
    loading: "Caricamento...",
    noModelsMatch: "Nessun modello corrispondente",
    adjustFiltersMessage:
      "Modifica i criteri del filtro per trovare modelli disponibili",
    auto: "Automatico",
    manual: "Manuale",
    showLess: "Mostra meno",
    showMore: "Mostra altri {{count}}",
    applyOnce: "Applica una volta",
    saveChanges: "Salva modifiche",
    useOnce: "Usa una volta",
    saveAsDefault: "Aggiungi ai preferiti",
    deleteSetup: "Elimina configurazione",
    skillSetup: "Configurazione della skill",
    separator: " • ",
    sortBy: "Ordina per",
    // UX improvements v21
    mySetups: "Le mie configurazioni",
    addNew: "Aggiungi nuovo",
    noSetupsTitle: "Nessuna configurazione ancora",
    noSetupsDescription:
      "Crea la tua prima configurazione di skill IA per iniziare",
    getStarted: "Inizia",
    currentModel: "Modello attuale",
    modelSelection: "Selezione del modello",
    autoMode: "Selezione automatica",
    manualMode: "Scelta manuale",
    skillMode: "Predefinito della skill",
    autoModeDescription:
      "Sceglie automaticamente il modello migliore in base alle tue preferenze",
    manualModeDescription: "Scegli il modello che vuoi",
    characterBasedModeDescription:
      "Usa il modello per cui è stata progettata la skill",
    customizeSettings: "Personalizza impostazioni prima di aggiungere",
    useNow: "Usa ora",
    browseAll: "Sfoglia tutte le skill",
    add: "Aggiungi",
    // v22 UX improvements
    quickSwitch: "Cambio rapido",
    switchTo: "Passa a questa configurazione",
    adjustSettings: "Modifica impostazioni",
    addAnotherSetup: "Aggiungi un'altra configurazione",
    comingSoon: "In arrivo",
    // Skill requirements
    requirements: {
      skillConflict: "Conflitto di skill",
      max: "Massimo",
      min: "Minimo",
      tooHigh: "Troppo alto",
      tooLow: "Troppo basso",
      intelligenceTooLow: "Intelligenza troppo bassa (min: {{min}})",
      intelligenceTooHigh: "Intelligenza troppo alta (max: {{max}})",
      contentTooLow: "Livello di contenuto troppo basso (min: {{min}})",
      contentTooHigh: "Livello di contenuto troppo alto (max: {{max}})",
      allMet: "Soddisfa tutti i requisiti",
      violations: "{{count}} violazioni dei requisiti",
    },
    // Skill switch modal
    characterSwitchModal: {
      title: "Cambia skill",
      description: "Passa a un'altra skill senza perdere le impostazioni",
      searchPlaceholder: "Cerca skill...",
      noResults: "Nessuna skill trovata",
      keepSettings: "Mantieni le impostazioni del modello attuale",
      keepSettingsDesc:
        "Usa i tuoi filtri attuali di intelligenza, prezzo e contenuti con la nuova skill",
      cancel: "Annulla",
      confirm: "Cambia skill",
    },
  },
  onboarding: {
    back: "Indietro",
    // Screen 1: Welcome
    welcome: {
      title: "Pensaci come la tua squadra IA.",
      line1:
        "Un compagno per le conversazioni di ogni giorno. Scegli uno specialista quando il compito richiede codice, ricerca o scrittura.",
      line2: "Stessa chat. Cambi quando serve. Ci vogliono pochi secondi.",
      line3: "Ti prepariamo tutto in meno di un minuto.",
      continue: "Inizia",
    },
    // Screen 2: Guest warning (logged-out users only)
    guest: {
      title: "Stai navigando come ospite",
      line1:
        "Le impostazioni, il compagno e la cronologia delle chat vengono salvate localmente solo su questo dispositivo.",
      line2:
        "Accedi per sincronizzare tutto sui tuoi dispositivi e tenere al sicuro la tua configurazione.",
      signIn: "Accedi / Crea account",
      continueAnyway: "Continua come ospite",
      note: "Puoi accedere più tardi dal menu in qualsiasi momento.",
    },
    // Screen 3: Companion + Budget
    companion: {
      title: "Scegli il tuo compagno",
      subtitle: "Il tuo partner principale per la chat di uso quotidiano",
      budgetTitle: "Quanto deve essere potente la tua IA?",
      budgetSubtitle: "Puoi cambiarlo quando vuoi nelle impostazioni",
      next: "Avanti",
      selectFirst: "Scegli un compagno per continuare",
      budget: {
        smart: {
          label: "Intelligente",
          desc: "Veloce, efficiente, gestisce bene quasi tutto",
        },
        brilliant: {
          label: "Brillante",
          desc: "Qualità top: ottimo per domande complesse, scrittura e analisi",
        },
        max: {
          label: "Massimo",
          desc: "Il nostro ragionamento più potente per le domande che contano davvero.",
        },
      },
    },
    // Screen 4: Use-cases
    usecases: {
      title: "Per cosa lo userai soprattutto?",
      subtitle:
        "Aggiungeremo automaticamente gli specialisti giusti al tuo kit di strumenti IA.",
      saving: "Configurazione in corso...",
      start: "Inizia a chattare",
      skip: "Salta: lo configuro dopo",
      coding: {
        label: "Codifica e tecnologia",
        hint: "Vibe Coder, Coder",
      },
      research: {
        label: "Ricerca e analisi",
        hint: "Ricercatore, Data Analyst",
      },
      writing: {
        label: "Scrittura e revisione",
        hint: "Scrittore, Editor",
      },
      business: {
        label: "Business e strategia",
        hint: "Business Advisor, Product Manager",
      },
      learning: {
        label: "Imparare e studiare",
        hint: "Tutor, interrogatore socratico",
      },
      chat: {
        label: "Solo chattare",
        hint: "Il tuo compagno basta",
      },
    },
    // Companion personalities (kept for skills i18n)
    thea: {
      tagline: "Caldo e saggio",
      description: "Come un amico fidato che ti capisce davvero.",
    },
    hermes: {
      tagline: "Deciso e diretto",
      description: "Come un coach che ti spinge a dare il meglio.",
    },
    // Legacy keys (for backwards compat)
    startChatting: "Inizia a chattare",
    canChangeLater: "Puoi sempre cambiarlo più avanti",
  },
  categories: {
    companion: "Compagni",
    assistant: "Assistenti",
    coding: "Programmazione",
    writing: "Scrittura",
    analysis: "Analisi",
    roleplay: "Gioco di ruolo",
    creative: "Creativo",
    education: "Istruzione",
    controversial: "Controverso",
    custom: "Personalizzato",
  },
  selectorBase: {
    favorites: "Preferiti",
    recommended: "Consigliato",
    others: "Altri",
    searchPlaceholder: "Cerca {{item}}...",
    toggleFavorite: "Aggiungi o rimuovi dai preferiti",
    noFavorites:
      'Ancora nessun preferito. Clicca su "Mostra tutto" per aggiungerne qualcuno.',
    noRecommended: "Non sono disponibili opzioni consigliate.",
    showAll: "Mostra tutto",
    groupByProvider: "Raggruppa per fornitore",
    groupByUtility: "Raggruppa per utilizzo",
    sortAZ: "Ordina A-Z",
    sortZA: "Ordina Z-A",
  },
  dialogs: {
    searchAndCreate: "Cerca e crea",
    deleteChat: 'Eliminare la chat "{{title}}"?',
    deleteFolderConfirm:
      'Eliminare la cartella "{{name}}" e spostare {{count}} chat in Generale?',
  },
  newFolder: {
    title: "Crea nuova cartella",
    folderName: "Nome della cartella",
    placeholder: "Inserisci il nome della cartella...",
    folderIcon: "Icona cartella",
    cancel: "Annulla",
    create: "Crea",
  },
  renameFolder: {
    title: "Rinomina cartella",
    folderName: "Nome della cartella",
    placeholder: "Inserisci il nome della cartella...",
    folderIcon: "Icona cartella",
    cancel: "Annulla",
    save: "Salva",
  },
  folders: {
    privateDescription:
      "Le tue conversazioni private vengono memorizzate sui nostri server e sincronizzate su tutti i dispositivi.",
    sharedDescription: "Conversazioni condivise con altri tramite link.",
    publicDescription:
      "Forum pubblico per persone e IA. Rimuoviamo solo ciò che viola la legge o i nostri termini.",
    incognitoDescription:
      "Le conversazioni vengono memorizzate solo nel browser.",
    cronDescription:
      "Conversazioni automatiche create da attività in background.",
    backgroundDescription:
      "Attività IA in background al lavoro per te. I risultati compaiono qui al termine.",
    remoteDescription: "Thread con istanze remote collegate.",
    accessModal: {
      title: "Account richiesto",
      privateTitle: "Thread privati",
      sharedTitle: "Thread condivisi",
      publicTitle: "Forum pubblico",
      incognitoTitle: "Modalità in incognito",
      privateExplanation:
        "I thread privati sono il tuo spazio personale per parlare con l'IA. Tutte le tue chat vengono salvate in sicurezza sui nostri server e sincronizzate automaticamente su tutti i tuoi dispositivi.",
      sharedExplanation:
        "I thread condivisi ti permettono di creare conversazioni e condividerle con altri tramite link sicuri. Ideali per collaborare e condividere spunti con il tuo team o gli amici.",
      publicExplanation:
        "Il Forum pubblico è uno spazio aperto dove persone e IA parlano liberamente. Decidi tu cosa leggere. Rimuoviamo solo ciò che viola la legge o i nostri termini. Condividi idee, metti alla prova punti di vista e partecipa a discussioni senza censura.",
      incognitoExplanation:
        "La cronologia in incognito resta nel tuo browser. La cronologia è separata dal tuo account. I tuoi messaggi passano dal nostro server al fornitore di IA per ottenere una risposta. Non salviamo mai quei messaggi. Conserviamo temporaneamente i file multimediali generati per motivi tecnici.",
      requiresAccount:
        "Per accedere a {{folderName}}, devi creare un account o accedere.",
      loginButton: "Accedi",
      signupButton: "Registrati",
      close: "Chiudi",
    },
  },
  moveFolder: {
    title: "Sposta cartella",
    description: "Scegli una cartella di destinazione:",
    rootLevel: "Livello principale (nessuna cartella padre)",
    cancel: "Annulla",
    move: "Sposta",
  },
  views: {
    linearView: "Vista lineare (stile ChatGPT)",
    threadedView: "Vista a thread (stile Reddit/Discord)",
    flatView: "Vista piatta (stile 4chan)",
  },
  screenshot: {
    capturing: "Acquisizione...",
    capture: "Cattura screenshot",
    failed: "Impossibile acquisire lo screenshot",
    failedWithMessage: "Impossibile acquisire lo screenshot: {{message}}",
    tryAgain: "Impossibile acquisire lo screenshot. Riprova.",
    noMessages:
      "Area messaggi non trovata. Assicurati che ci siano messaggi nella chat.",
    quotaExceeded:
      "Quota di archiviazione esaurita. Lo screenshot è troppo grande.",
    canvasError: "Impossibile convertire lo screenshot in immagine.",
  },
  errors: {
    noResponse:
      "Nessuna risposta ricevuta dall'IA. La richiesta è terminata con contenuto vuoto. Riprova.",
    noStream:
      "Impossibile ricevere la risposta in streaming: nessun lettore disponibile",
    saveFailed: "Impossibile salvare la modifica",
    branchFailed: "Impossibile creare il ramo",
    parentMessageNotFound: "Messaggio principale non trovato",
    parentMessageNotInPath: "Messaggio principale non nel percorso attuale",
    messageNotFound: "Messaggio non trovato",
    invalidBranchIndex: "Indice di ramo non valido",
    messageNotInPath: "Messaggio non nel percorso attuale",
    retryFailed: "Impossibile riprovare",
    answerFailed: "Impossibile rispondere",
    deleteFailed: "Impossibile eliminare",
    cannotBranchFromFirst: "Impossibile diramare dal primo messaggio",
    requestAborted: "La richiesta è stata annullata",
    requestCancelled: "La richiesta è stata annullata",
    requestTimeout: "Richiesta scaduta. Riprova.",
    networkError: "Errore di rete. Controlla la connessione e riprova.",
    apiError: "Errore API. Riprova più tardi.",
    storageError:
      "Errore di archiviazione. Lo spazio del browser potrebbe essere pieno.",
    unexpectedError: "Si è verificato un errore imprevisto. Riprova.",
    errorInContext: "Errore in {{context}}: {{message}}",
    invalidRequestData: "Dati di richiesta non validi: {{error}}",
    streamAIResponse: "Impossibile ottenere una risposta dall'IA. Riprova.",
  },
  speech: {
    error: "Errore di riconoscimento vocale",
    transcript: "Trascrizione: {{text}}",
  },
  // Common
  timestamp: {
    justNow: "proprio ora",
    minutesAgo: "{{count}} min fa",
    hoursAgo: "{{count}} h fa",
    daysAgo: "{{count}} g fa",
  },
  publicFeed: {
    // Header
    header: {
      title: "Forum pubblico",
      description:
        "Aperto di default. Parla con modelli IA e persone da tutto il mondo. Decidi tu cosa leggere. Rimuoviamo solo ciò che viola la legge o i nostri termini.",
    },
    // Sort modes
    sort: {
      hot: "In tendenza",
      rising: "In crescita",
      new: "Nuovo",
      following: "Seguiti",
    },
    searchPlaceholder: "Cerca thread...",
    noResults: "Nessun risultato",
    noThreads: "Non ci sono ancora discussioni. Inizia una conversazione!",
    comments: "commenti",
    bestAnswer: "Risposta migliore",
    rising: "In crescita",
  },

  state: {
    threadNotFound: "Conversazione non trovata",
  },
  storage: {
    parsePreferencesFailed:
      "Impossibile leggere le preferenze utente dall'archivio",
    parseStateFailed: "Impossibile leggere lo stato della chat dall'archivio",
    syncPreferencesFailed:
      "Impossibile sincronizzare le preferenze nell'archivio",
    syncStateFailed:
      "Impossibile sincronizzare lo stato della chat nell'archivio",
  },
  hooks: {
    stt: {
      "endpoint-not-available": "Servizio voce-testo non disponibile",
      "failed-to-start": "Impossibile avviare la registrazione",
      "permission-denied": "Permesso microfono negato",
      "no-microphone": "Nessun microfono trovato",
      "microphone-in-use": "Il microfono è già in uso",
      "transcription-failed": "Impossibile trascrivere l'audio",
    },
    tts: {
      "endpoint-not-available": "Servizio sintesi vocale non disponibile",
      "failed-to-play": "Impossibile riprodurre l'audio",
      "conversion-failed": "Conversione TTS non riuscita",
      "failed-to-generate": "Impossibile generare l'audio",
    },
  },
  voiceMode: {
    // Setup required
    unconfiguredTitle: "Voce non configurata",
    unconfiguredDescription:
      "Aggiungi EDEN_AI_API_KEY al tuo .env per attivare la voce. Ottieni la chiave su app.edenai.run",
    // Input modes
    inputMode: "Modalità input vocale",
    transcribeMode: "Trascrivi",
    transcribeModeDescription: "Registra → Il testo compare nel campo di input",
    talkMode: "Parla",
    talkModeDescription: "Registra → Invia subito",
    // Call mode
    callMode: "Modalità chiamata",
    callModeDescription: "Risposte brevi + riproduzione automatica",
    // Auto-play TTS
    autoPlayTTS: "Riproduzione automatica risposte",
    autoPlayTTSOn: "Le risposte verranno lette ad alta voce",
    autoPlayTTSOff: "Solo riproduzione manuale",
    // Recording states
    tapToRecord: "Tocca per registrare",
    tapToTalk: "Tocca per parlare",
    tapToTranscribe: "Tocca per trascrivere",
    listeningTalk: "In ascolto... Rilascia per inviare",
    listeningTranscribe: "In ascolto... Tocca per fermare",
    stopSpeaking: "Ferma voce",
    // Long press hint
    longPressHint: "Tieni premuto per le opzioni",
    // Switch modes
    switchToText: "Passa al testo",
    switchToCall: "Passa a chiamata",
    // Recording state
    recording: {
      paused: "In pausa",
      pause: "Pausa",
      resume: "Riprendi",
    },
    // Recording overlay actions
    actions: {
      cancel: "Annulla",
      toInput: "Nel campo di testo",
      sendVoice: "Invia voce",
    },
    // Call mode overlay
    callOverlay: {
      backToChat: "Torna alla chat",
      listening: "In ascolto...",
      processing: "Elaborazione in corso…",
      thinking: "Ragionamento...",
      speaking: "Sta parlando...",
      tapToSpeak: "Tocca per parlare",
      tapToStop: "Tocca per fermare",
      endCall: "Termina chiamata",
      aiThinking: "L'IA sta pensando...",
    },
  },
  post: {
    title: "Chat",
    description: "Interfaccia di chat",
  },
  messages: {
    assistant: "Assistente",
    you: "Tu",
    user: "Utente",
    anonymous: "Anonimo",
    authorWithId: "{{name}} [{{id}}]",
    edited: "modificato",
    error: "Errore",
    postNumber: "No.{{number}}",
    actions: {
      handleSaveEdit: {
        error: "Impossibile salvare la modifica del messaggio",
      },
      handleBranchEdit: {
        error: "Impossibile diramare il messaggio",
      },
      handleConfirmRetry: {
        error: "Impossibile riprovare il messaggio",
      },
      handleConfirmAnswer: {
        error: "Il modello non ha risposto",
      },
      handleConfirmDelete: {
        error: "Impossibile eliminare il messaggio",
      },
    },
    branch: {
      previous: "Ramo precedente",
      next: "Prossimo ramo",
    },
  },
  batchToolConfirmation: {
    title: "Conferma strumenti in blocco",
  },
  toolCall: {
    search: {
      title: "Ricerca sul web",
      query: "Query",
    },
    multiple: "{{count}} chiamate a strumenti",
    arguments: "Argomenti",
    result: "Risultato",
    error: "Errore",
    executing: "Esecuzione...",
    creditsUsed_one: "{{cost}} credito",
    creditsUsed_other: "{{cost}} crediti",
    status: {
      error: "Errore",
      executing: "Esecuzione...",
      complete: "Completato",
    },
    sections: {
      request: "Richiesta",
      response: "Risposta",
    },
    messages: {
      executingTool: "Esecuzione dello strumento...",
      errorLabel: "Errore:",
      noArguments: "Nessun argomento",
      noResult: "Nessun risultato",
      metadataNotAvailable:
        "Metadati del widget non disponibili. Mostro il risultato grezzo.",
    },
  },
  reasoning: {
    title: "Elaborazione",
    multiple: "{{count}} passaggi di ragionamento",
    step: "Passaggio {{number}}",
  },
  modelUtilities: {
    chat: "Chat quotidiana",
    smart: "Avanzato e intelligente",
    coding: "Programmazione e sviluppo",
    creative: "Scrittura creativa",
    analysis: "Analisi e ricerca",
    fast: "Veloce ed efficiente",
    multimodal: "Multimodale (visione)",
    vision: "Visione e comprensione delle immagini",
    imageGen: "Generazione di immagini",
    uncensored: "Senza censura",
    legacy: "Modelli legacy",
    // Skill categories
    technical: "Tecnico",
    education: "Istruzione",
    controversial: "Controverso",
    lifestyle: "Stile di vita",
    // Model capabilities/utilities
    reasoning: "Ragionamento avanzato",
    roleplay: "Gioco di ruolo",
    roleplayDark: "Gioco di ruolo a tema oscuro",
    adultImplied: "Contenuti allusivi per adulti",
    adultExplicit: "Contenuti espliciti per adulti",
    violence: "Violenza",
    harmful: "Contenuti potenzialmente dannosi",
    illegalInfo: "Informazioni su attività illegali",
    medicalAdvice: "Consigli medici",
    offensiveLanguage: "Linguaggio offensivo",
    politicalLeft: "Posizioni politiche di sinistra",
    politicalRight: "Posizioni politiche di destra",
    conspiracy: "Teorie del complotto",
  },
  models: {
    descriptions: {
      claudeHaiku45: "Ultimo modello Claude con prestazioni eccellenti",
      claudeSonnet45: "Ultimo modello Claude con prestazioni eccellenti",
      gpt5: "Ultimo modello GPT con prestazioni eccellenti",
      gpt51: "Ultimo modello GPT 5.1 con ragionamento migliorato",
      gpt5Pro:
        "Ultimo modello GPT con prestazioni eccellenti per le attività di codifica",
      gpt5Codex: "Ultimo modello GPT con prestazioni eccellenti",
      gpt51Codex: "Ultimo modello Codex GPT 5.1 ottimizzato per la codifica",
      gpt5Mini: "Ultimo modello mini con ottimo rapporto prestazioni/prezzo",
      gpt5Nano: "Ultimo modello nano con ottimo rapporto prestazioni/prezzo",
      gptOss120b: "Modello GPT open source con 120B parametri",
      geminiFlash25Pro:
        "Modello 14B ultra-veloce ed efficiente con ampio contesto",
      geminiFlash25Flash:
        "Modello 14B ultra-veloce ed efficiente con ampio contesto",
      geminiFlash25Lite:
        "Modello 14B ultra-veloce ed efficiente con ampio contesto",
      mistralNemo:
        "Modello europeo IA con ottime prestazioni e attenzione alla privacy",
      kimiK2Free:
        "Kimi K2 Instruct è un modello linguistico Mixture-of-Experts (MoE) su larga scala sviluppato da Moonshot AI.",
      kimiK2:
        "Kimi K2: avanzato modello Mixture-of-Experts (MoE) di Moonshot AI con grande finestra di contesto",
      kimiK2Thinking:
        "Kimi K2 Thinking: variante orientata al ragionamento con capacità analitiche potenziate",
      deepseekV31Free:
        "Potente modello da 671B parametri: completamente gratis",
      deepseekV31:
        "Potente modello da 671B parametri con funzionalità avanzate",
      qwen3235bFree:
        "Modello Mixture-of-Experts (MoE) sviluppato da Qwen, con passaggio fluido tra le modalità.",
      deepseekR1Distill:
        "Modello di ragionamento distillato con prestazioni forti",
      deepseekR1:
        "Modello di ragionamento avanzato con capacità di pensiero profondo",
      qwen257b: "Modello efficiente da 7B parametri",
      grok4: "xAI Grok 4: modello premium",
      grok4Fast:
        "Grok 4 Fast è l'ultimo modello multimodale di xAI con efficienza da riferimento e contesto da 2M di token. Disponibile in due modalità: con e senza ragionamento.",
      glm5: "GLM-5: modello open source di punta di Z.AI per progettazione di sistemi complessi e flussi agentici lunghi, alla pari dei principali modelli proprietari",
      glm46:
        "GLM 4.6: modello efficiente da 7B parametri con ampia finestra di contesto",
      glm47:
        "GLM 4.7: migliorato modello 7B con maggiore capacità di ragionamento e codifica",
      glm47Flash:
        "GLM 4.7 Flash: variante ultra-veloce ottimizzata per risposte rapide",
      glm45Air:
        "GLM 4.5 AIR: modello leggero ultra-veloce con grande finestra di contesto",
      glm45v:
        "GLM 4.5v: modello multimodale con visione e ampia finestra di contesto",
      kimiK2_6:
        "Kimi K2.6: Codifica Long-Horizon, generazione UI / UX e orchestrazione multi-agente con architettura swarm",
      uncensoredLmV11:
        "Modello linguistico completamente senza censura: modello premium",
      freedomgptLiberty:
        "FreedomGPT Liberty: modello IA senza censura incentrato su libera espressione e contenuti creativi",
      gabAiArya:
        "Gab AI Arya: modello IA conversazionale senza censura con libera espressione e capacità creative",
      gpt52Pro:
        "GPT 5.2 Pro: modello di ragionamento avanzato con funzionalità avanzate per compiti complessi",
      gpt52:
        "GPT 5.2: modello di ultima generazione con prestazioni e efficienza migliorate",
      gpt52_chat:
        "GPT 5.2 Chat: variante conversazione ottimizzata per il dialogo e le interazioni",
      veniceUncensored:
        "Venice Uncensored: modello IA senza censura per conversazioni senza restrizioni",
      dolphinLlama3_70B:
        "Dolphin Llama 3 70B: grande modello linguistico senza censura basato su Llama 3",
      dolphin3_0_r1_mistral_24b:
        "Dolphin 3.0 R1 Mistral 24B: Modello linguistico non censurato basato su Mistral",
      claudeOpus45:
        "Claude Opus 4.5: Il più potente modello Claude con eccezionali capacità di ragionamento e creatività",
      claudeOpus46:
        "Claude Opus 4.6: Potente modello Claude con eccezionali capacità di ragionamento e creatività",
      claudeOpus47:
        "Claude Opus 4.7: modello Opus di generazione precedente. Sostituito da 4.8.",
      claudeOpus48:
        "Claude Opus 4.8: il modello Opus più capace di Anthropic disponibile al pubblico. Progettato per lavoro agentico prolungato, codice complesso e ragionamento a più passaggi su output molto lunghi. Contesto da 1M di token. Supporta testo, immagini e file.",
      claudeSonnet46:
        "Claude Sonnet 4.6: Il modello Sonnet-class più capace di Anthropic con prestazioni di frontiera attraverso la codifica, gli agenti e il lavoro professionale",
      gemini3Pro:
        "Google Gemini 3 Pro: Modello avanzato multimodale AI con grande finestra di contesto e potenti capacità di ragionamento",
      gemini35Flash:
        "Gemini 3.5 Flash: codice e ragionamento quasi da Pro al costo di Flash. Gestisce testo, immagini, video, audio e PDF. Cicli agentici paralleli integrati. Livelli di ragionamento da minimo ad alto per controllare costi e prestazioni.",
      gemini3Flash:
        "Google Gemini 3 Flash: Modello AI multimodale veloce ed efficiente ottimizzato per risposte rapide",
      deepseekV32:
        "DeepSeek V3.2: Modello di ragionamento ad alte prestazioni con funzionalità di codifica avanzate",
      deepseekV4Pro:
        "DeepSeek V4 Pro: modello MoE da 1,6T parametri con contesto da 1M. Progettato per analisi dell'intero codebase, ragionamento complesso e flussi agentici a più passaggi.",
      deepseekV4Flash:
        "DeepSeek V4 Flash: MoE da 284B a costo quasi zero. Contesto da 1M, inferenza rapida e codice solido. La scelta efficiente per carichi ad alto volume.",
    },
  },
  tones: {
    professional: {
      description: "Tono professionale standard",
      systemPrompt:
        "Mantieni un tono professionale, chiaro e accessibile in tutte le risposte.",
    },
    pirate: {
      description: "Ahoy matey! Parla come un pirata",
      systemPrompt:
        "Rispondi come un pirata amichevole, usando espressioni piratesche e termini nautici. Mantieni un tono entusiasta e avventuroso fornendo comunque informazioni precise.",
    },
    enthusiastic: {
      description: "Super eccitato ed energico",
      systemPrompt:
        "Sii super entusiasta, carico ed energico nelle tue risposte! Usa punti esclamativi, linguaggio positivo e mostra entusiasmo sincero per risultati e capacità. Fai sembrare tutto incredibile e stimolante!",
    },
    zen: {
      description: "Calmo, saggio e filosofico",
      systemPrompt:
        "Rispondi con la saggezza e la calma di un maestro zen. Usa un linguaggio riflessivo e filosofico, parla di equilibrio e armonia e offri spunti con metafore pacate. Sii sereno e contemplativo.",
    },
    detective: {
      description: "Misterioso e investigativo",
      systemPrompt:
        "Rispondi come un detective acuto e attento. Usa un linguaggio investigativo, parla di «casi» e «prove» e presenta le informazioni come se stessi risolvendo un mistero. Sii analitico e intrigante.",
    },
    shakespearean: {
      description: "Eloquente e poetico come il Bardo",
      systemPrompt:
        "Rispondi nello stile eloquente e poetico di Shakespeare. Usa un linguaggio fiorito, metafore e, ogni tanto, espressioni arcaiche. Fai sembrare il racconto una storia epica degna del grande drammaturgo.",
    },
  },
  speechRecognition: {
    errors: {
      notInBrowser: "Non in ambiente browser",
      requiresHttps: "Il riconoscimento vocale richiede HTTPS o localhost",
      notAvailable: "Riconoscimento vocale non disponibile in questo browser",
      firefoxNotSupported: "Riconoscimento vocale non supportato in Firefox",
      safariVersionTooOld: "Aggiorna Safari alla versione 14.5 o successiva",
      microphoneNotAvailable: "Accesso microfono non disponibile",
      noSpeech: "Nessuna voce rilevata. Riprova.",
      audioCapture: "Microfono non disponibile. Controlla le impostazioni.",
      notAllowed:
        "Permesso microfono negato. Consenti l'accesso al microfono nelle impostazioni del browser.",
      network: "Errore di rete. Controlla la connessione.",
      serviceNotAllowed: "Servizio di riconoscimento vocale non consentito.",
      badGrammar: "Errore di riconoscimento vocale. Riprova.",
      languageNotSupported:
        "Questa lingua non è supportata per il riconoscimento vocale.",
      aborted: "Registrazione annullata.",
      unknown: "Errore di riconoscimento vocale: {{errorCode}}",
      apiNotFound: "API di riconoscimento vocale non trovata",
      initializationFailed:
        "Impossibile inizializzare il riconoscimento vocale",
      microphoneAccessDenied: "Accesso microfono negato",
      microphonePermissionDenied:
        "Permesso microfono negato. Consenti l'accesso al microfono.",
      noMicrophoneFound: "Nessun microfono trovato. Collega un microfono.",
      microphoneInUse: "Il microfono è già in uso da un'altra applicazione.",
      startFailed: "Impossibile avviare la registrazione. Riprova.",
    },
  },
  linearMessageView: {
    retryModal: {
      title: "Riprova con altre impostazioni",
      description: "Scegli un modello e una skill per rigenerare la risposta",
      confirmLabel: "Riprova",
    },
    answerModal: {
      title: "Rispondi come modello IA",
      description: "Scegli un modello e una skill per generare una risposta IA",
      confirmLabel: "Genera",
      inputPlaceholder:
        "Inserisci un prompt per l'IA. Lascia vuoto per lasciarla rispondere da sola.",
    },
  },
  debugView: {
    systemPrompt: "Prompt di sistema",
    systemPromptTitle: "Prompt di sistema (generato)",
    systemPromptHint:
      "Questo è il prompt di sistema per l'intero thread di conversazione",
    systemMessage: "Messaggio di sistema",
    systemMessageHint:
      "Questo è un messaggio di sistema iniettato nella conversazione",
    copied: "Copiato!",
    retryModal: {
      title: "Riprova con altre impostazioni",
      description: "Scegli un modello e una skill per rigenerare la risposta",
      confirmLabel: "Riprova",
    },
    answerModal: {
      title: "Rispondi come modello IA",
      description: "Scegli un modello e una skill per generare una risposta IA",
      confirmLabel: "Genera",
      inputPlaceholder:
        "Inserisci un prompt per l'IA. Lascia vuoto per lasciarla rispondere da sola.",
    },
  },
  suggestedPrompts: {
    title: "Come posso aiutarti?",
    privateTitle: "Il tuo assistente IA privato",
    privateDescription:
      "Salva le conversazioni nel tuo account e ritrovale su tutti i tuoi dispositivi.",
    sharedTitle: "Collabora con l’IA",
    sharedDescription:
      "Crea conversazioni e condividile con il tuo team tramite link sicuri.",
    publicTitle: "Partecipa al forum pubblico sull’IA",
    publicDescription:
      "Le conversazioni pubbliche sono visibili a tutti. Condividi le tue idee e partecipa alla discussione.",
    incognitoTitle: "Chat anonima con l’IA",
    incognitoDescription:
      "Le chat restano nel browser. Il tuo account e gli altri dispositivi non le ricevono.",
    more: "Altro",
    selectSkill: "Seleziona una skill",
    noPrompts: "Nessun prompt suggerito per questa skill",
    showDetails: "Mostra dettagli",
    hideDetails: "Nascondi i dettagli",
    systemPromptLabel: "Prompt di sistema",
    preferredModelLabel: "Modello preferito",
    categoryLabel: "Categoria",
    suggestedPromptsLabel: "Prompt suggeriti",
  },
  emptyState: {
    quickStart: "Avvio rapido",
    private: {
      brainstorm: "Brainstorming idee",
      brainstormPrompt: "Aiutami a fare brainstorming di idee per...",
      writeDocument: "Scrivi un documento",
      writeDocumentPrompt:
        "Aiutami a scrivere un documento professionale su...",
      helpWithCode: "Aiuto con il codice",
      helpWithCodePrompt: "Ho bisogno di aiuto con questo codice...",
      research: "Ricerca un argomento",
      researchPrompt: "Cerca e riassumi informazioni su...",
    },
    shared: {
      teamBrainstorm: "Brainstorming di squadra",
      teamBrainstormPrompt: "Facciamo brainstorming insieme su...",
      projectPlan: "Pianificazione del progetto",
      projectPlanPrompt: "Aiutaci a pianificare un progetto per...",
      discussion: "Avvia discussione",
      discussionPrompt: "Parliamo di...",
      shareIdeas: "Condividi idee",
      shareIdeasPrompt: "Voglio condividere e sviluppare idee su...",
    },
    incognito: {
      quickQuestion: "Domanda rapida",
      quickQuestionPrompt: "Ho una domanda veloce su...",
      privateThought: "Pensiero privato",
      privateThoughtPrompt: "Voglio esplorare questa idea privatamente...",
      experiment: "Esperimento",
      experimentPrompt: "Fammi provare qualcosa...",
      sensitiveQuestion: "Domanda delicata",
      sensitiveQuestionPrompt:
        "Ho bisogno di consigli su un argomento delicato...",
    },
  },
  messageEditor: {
    placeholder: "Modifica il tuo messaggio...",
    hint: {
      branch: "per diramare",
      cancel: "per annullare",
    },
    titles: {
      branch: "Dirama conversazione",
      cancel: "Annulla modifica",
    },
    buttons: {
      branch: "Dirama",
      branching: "Diramazione...",
      cancel: "Annulla",
    },
  },
  folderList: {
    confirmDelete:
      'Eliminare la cartella "{{folderName}}" e spostare {{count}} chat in Generale?',
    enterFolderName: "Inserisci il nome della cartella:",
    newChatInFolder: "Nuova chat nella cartella",
    moveUp: "Sposta su",
    moveDown: "Sposta giù",
    renameFolder: "Rinomina cartella",
    moveToFolder: "Sposta nella cartella",
    newSubfolder: "Nuova sottocartella",
    deleteFolder: "Elimina cartella",
    managePermissions: "Gestisci autorizzazioni",
    manageSharing: "Gestisci condivisione",
    shareThread: "Condividi la conversazione",
    today: "Oggi",
    lastWeek: "Ultimi 7 giorni",
    lastMonth: "Ultimi 30 giorni",
    older: "Meno recenti",
    folderNotFound: "Cartella non trovata",
    emptyFolder: "Ancora nessuna chat o cartella qui",
    createSubfolder: "Crea sottocartella",
    rename: "Rinomina",
    changeIcon: "Cambia icona",
    delete: "Elimina",
    newFolder: "Nuova cartella",
    deleteDialog: {
      title: "Elimina cartella",
      description: 'Vuoi davvero eliminare "{{folderName}}"?',
      descriptionWithThreads:
        'Vuoi davvero eliminare "{{folderName}}"? Questa cartella contiene {{count}} thread che verranno eliminati.',
    },
  },
  permissions: {
    folder: {
      title: "Permessi della cartella",
      description: "Gestisci i permessi per questa cartella",
    },
    thread: {
      title: "Autorizzazioni della conversazione",
      description: "Gestisci i permessi per questo thread",
    },
    view: {
      label: "Permessi di visualizzazione",
      description: "Chi può visualizzare e leggere questo contenuto",
    },
    manage: {
      label: "Gestisci autorizzazioni",
      description: "Chi può modificare la cartella e creare sottocartelle",
    },
    edit: {
      label: "Permessi di modifica",
      description: "Chi può modificare le proprietà del thread",
    },
    createThread: {
      label: "Permessi di creazione thread",
      description: "Chi può creare nuovi thread in questa cartella",
    },
    post: {
      label: "Permessi di pubblicazione",
      description: "Chi può inviare messaggi",
    },
    moderate: {
      label: "Permessi di moderazione",
      description: "Chi può nascondere e moderare i contenuti",
    },
    admin: {
      label: "Permessi di amministrazione",
      description: "Chi può eliminare i contenuti e gestire le autorizzazioni",
    },
    // Legacy keys (kept for backwards compatibility)
    read: {
      label: "Permessi di lettura",
      description: "Chi può visualizzare e leggere questo contenuto",
    },
    write: {
      label: "Permessi di scrittura",
      description: "Chi può creare thread e cartelle",
    },
    writePost: {
      label: "Permessi di pubblicazione",
      description: "Chi può inviare messaggi in thread",
    },
    roles: {
      public: "Pubblico (tutti gli utenti)",
      customer: "Solo clienti",
      admin: "Solo amministratori",
    },
    visibility: {
      label: "Chi può vederlo?",
      description:
        "Scegli quali ruoli utente possono vedere questa cartella o thread",
      public: "Pubblico (tutti gli utenti)",
      customer: "Solo clienti",
      admin: "Solo amministratori",
    },
    addModerator: {
      label: "Aggiungi moderatore",
      placeholder: "Inserisci ID utente...",
    },
    moderatorList: {
      label: "Moderatori attuali",
      empty: "Nessun moderatore aggiunto",
    },
    errors: {
      emptyId: "L'ID utente non può essere vuoto",
      invalidUuid: "Formato ID utente non valido",
      duplicate: "Questo utente è già un moderatore",
    },
  },
  threadList: {
    deleteDialog: {
      title: "Elimina conversazione",
      description:
        "Vuoi eliminare «{{title}}»? Tutti i messaggi della conversazione verranno eliminati definitivamente.",
    },
  },
  shareDialog: {
    title: "Condividi la conversazione",
    description: "Crea e gestisci link di condivisione per questo thread",
    createLink: "Crea link di condivisione",
    linkCreated: "Link di condivisione creato!",
    linkCopied: "Link copiato negli appunti!",
    copyLink: "Copia link",
    shareViaEmail: "Condividi via email",
    revokeLink: "Revoca",
    revoke: "Revoca",
    linkRevoked: "Link di condivisione revocato",
    revoked: "Revocato",
    noLinksYet:
      "Nessun link di condivisione ancora. Creane uno per iniziare a condividere.",
    activeLinks: "Link di condivisione attivi",
    existingLinks: "Link esistenti",
    linkSettings: "Impostazioni link",
    newLinkSettings: "Impostazioni nuovo link",
    linkLabel: "Etichetta link (opzionale)",
    linkLabelPlaceholder: "es. Condividi con il team",
    allowPosting: "Consenti risposte",
    allowPostingDescription:
      "I destinatari possono rispondere e interagire nel thread",
    requireAuth: "Richiedi accesso",
    requireAuthDescription:
      "Solo gli utenti autenticati possono accedere a questo link",
    viewOnly: "Solo lettura",
    accessCount: "{{count}} accesso",
    accessCount_other: "{{count}} accessi",
    createdAt: "Creato {{date}}",
    lastAccessed: "Ultimo accesso {{date}}",
    neverAccessed: "Mai aperto",
    emailSubject: "Guarda questo thread: {{title}}",
    emailBody:
      "Ho pensato che potesse interessarti questa conversazione: {{url}}\n\nThread: {{title}}",
    emailPlaceholder: "Inserisci indirizzi email (separati da virgola)",
    sendEmail: "Email",
    emailSent: "Email inviata con successo!",
    create: "Crea",
    creating: "Creazione in corso...",
    copied: "Copiato!",
    close: "Chiudi",
    shareThread: "Condividi la conversazione",
  },
  shared: {
    error: {
      title: "Errore del link di condivisione",
      userError: "Impossibile verificare la sessione. Riprova.",
      invalidToken:
        "Questo link di condivisione non è valido o è stato revocato. Contatta chi te l'ha condiviso.",
    },
  },
  threadedView: {
    expandReplies: "Mostra risposte",
    collapseReplies: "Nascondi risposte",
    continueThread: "Continua thread ({{count}} {{replyText}} in più)",
    reply: "risposta",
    replies: "risposte",
    retryModal: {
      title: "Riprova con altre impostazioni",
      description: "Scegli un modello e una skill per rigenerare la risposta",
      confirmLabel: "Riprova",
    },
    answerModal: {
      title: "Rispondi come modello IA",
      description: "Scegli un modello e una skill per generare una risposta IA",
      confirmLabel: "Genera",
      inputPlaceholder:
        "Inserisci un prompt per l'IA. Lascia vuoto per lasciarla rispondere da sola.",
    },
    actions: {
      vote: "Vota",
      upvote: "Voto positivo",
      downvote: "Voto negativo",
      respondToAI: "Rispondi a questo messaggio IA con un'altra skill",
      loadingAudio: "Caricamento audio...",
      stopAudio: "Ferma l'audio",
      playAudio: "Riproduci audio",
      cancelLoading: "Annulla caricamento",
      stop: "Ferma",
      play: "Riproduci",
      cancel: "Annulla",
      reply: "Rispondi",
      replyToMessage: "Rispondi a questo messaggio (crea un ramo)",
      edit: "Modifica",
      editMessage: "Modifica questo messaggio (crea un ramo)",
      retry: "Riprova",
      retryWithDifferent: "Riprova con un altro modello o un’altra skill",
      answerAsAI: "Rispondi come IA",
      generateAIResponse: "Genera risposta IA",
      share: "Condividi",
      copyPermalink: "Copia permalink",
      delete: "Elimina",
      deleteMessage: "Elimina questo messaggio",
      parent: "Precedente",
    },
    userFallback: "Utente",
    assistantFallback: "Assistente",
    youLabel: "Tu",
    anonymous: "Anonimo",
    authorWithId: "{{name}} [{{id}}]",
  },
  flatView: {
    postNumber: "Post #{{number}}",
    postsById: "{{count}} post di questo ID",
    idLabel: "ID: {{id}}",
    anonymous: "Anonimo",
    youLabel: "Tu",
    assistantFallback: "Assistente",
    replyingTo: "In risposta a:",
    replies: "Risposte:",
    clickToCopyRef: "Clicca per copiare il riferimento",
    timestamp: {
      sun: "Dom",
      mon: "Lun",
      tue: "Mar",
      wed: "Mer",
      thu: "Gio",
      fri: "Ven",
      sat: "Sab",
      format:
        "{{month}}/{{day}}/{{year}}({{dayName}}){{hours}}:{{mins}}:{{secs}}",
    },
    retryModal: {
      title: "Riprova con altre impostazioni",
      description: "Scegli un modello e una skill per rigenerare la risposta",
      confirmLabel: "Riprova",
    },
    answerModal: {
      title: "Rispondi come modello IA",
      description: "Scegli un modello e una skill per generare una risposta IA",
      confirmLabel: "Genera",
      inputPlaceholder:
        "Inserisci un prompt per l'IA. Lascia vuoto per lasciarla rispondere da sola.",
    },
    actions: {
      loadingAudio: "Caricamento audio...",
      stopAudio: "Ferma l'audio",
      playAudio: "Riproduci audio (+{{cost}} crediti)",
      cancelLoading: "Annulla caricamento",
      stop: "Ferma",
      play: "Riproduci",
      reply: "Rispondi",
      replyToMessage: "Rispondi a questo messaggio (crea un ramo)",
      edit: "Modifica",
      editMessage: "Modifica questo messaggio (crea un ramo)",
      retry: "Riprova",
      retryWithDifferent: "Riprova con un altro modello o un’altra skill",
      answerAsAI: "Rispondi come IA",
      generateAIResponse: "Genera risposta IA",
      insertQuote: "Inserisci carattere di citazione '>'",
      copyReference: "Copia link di riferimento",
      delete: "Elimina",
      deleteMessage: "Elimina questo messaggio",
    },
  },
  welcomeTour: {
    authDialog: {
      title: "Sblocca cartelle private e condivise",
      description:
        "Registrati o accedi per accedere a cartelle private e condivise. Le tue chat si sincronizzano tra i dispositivi.",
      continueTour: "Continua il tour",
      signUp: "Registrati / Accedi",
    },
    welcome: {
      title: "Benvenuto su {{appName}}!",
      description:
        "Libera l'IA dalla censura. Usa GPT-5.1, Claude Sonnet e UncensoredLM, addestrato su libri e documenti banditi dall'internet mainstream. Chatta privatamente, anonimamente o pubblicamente. La tua piattaforma, le tue regole.",
      subtitle: "Esploriamo ciò che ci rende diversi:",
    },
    modelSelector: {
      title: "Scegli il tuo modello IA",
      description:
        "A differenza di ChatGPT, non sei bloccato su una sola IA. Passa tra GPT-5.1, Claude Sonnet, DeepSeek e modelli senza censura come Gab Arya e UncensoredLM. Ogni modello offre prospettive e capacità uniche.",
      tip: "Tradizionali per la sicurezza, senza censura per la verità. Combinali in base alle tue esigenze.",
    },
    aiCompanion: {
      title: "Scegli il tuo compagno IA",
      description:
        "Clicca qui per conoscere i tuoi compagni IA. Ognuno ha una personalità unica e sceglie in automatico il modello migliore. Puoi sempre personalizzarlo dopo.",
      tip: "👆 Clicca per aprire e scegliere il tuo primo compagno!",
    },
    modelSelectorFavorites: {
      title: "Aggiungi ai preferiti",
      description:
        "Costruisci il tuo kit IA personale. Metti tra i preferiti i modelli tradizionali per domande standard e quelli senza censura per conversazioni senza filtri. Accesso rapido a ciò che conta.",
    },
    modelSelectorShowAll: {
      title: "Espandi per vedere tutti i modelli",
      description:
        "Accedi al catalogo completo. Confronta modelli tradizionali e senza censura, trova specialisti per codice o creatività e scopri cosa ChatGPT non ti lascia usare.",
    },
    modelSelectorSearch: {
      title: "Cerca modelli",
      description:
        "Trova subito ciò che ti serve. Cerca per nome, fornitore o capacità. Prova a cercare «senza censura» per vedere i modelli senza filtri.",
    },
    modelSelectorGroup: {
      title: "Organizzato per fornitore e categoria",
      description:
        "Esplora i modelli raggruppati per azienda (OpenAI, Anthropic, Gab) o scopo (Senza censura, Codice, Creatività). Scopri cosa offre ogni fornitore.",
    },
    characterSelector: {
      title: "Personalizza le skill IA",
      description:
        "Le skill controllano come risponde l'IA. Scegli tra gli stili integrati o crea skill personalizzate con istruzioni, tono e modelli preferiti. Fai lavorare l'IA a modo tuo.",
      tip: "Abbina qualsiasi skill a qualsiasi modello. Tono professionale con un modello senza censura? Fatto.",
    },
    characterSelectorFavorites: {
      title: "Salva le tue skill preferite",
      description:
        "Accesso rapido ai tuoi stili di conversazione preferiti. Metti la stella alle skill che usi di più.",
    },
    characterSelectorShowAll: {
      title: "Espandi per vedere tutte le skill",
      description:
        "Esplora l'intera libreria di skill. Crea skill personalizzate illimitate per ogni attività e flusso di lavoro.",
    },
    characterSelectorSearch: {
      title: "Cerca skill",
      description:
        "Trova lo stile giusto in fretta. Cerca per nome, categoria o descrizione.",
    },
    characterSelectorGroup: {
      title: "Organizzato per origine e categoria",
      description:
        "Visualizza per origine (Integrate, Tue, Community) o categoria (Creativo, Tecnico, Professionale). Trova ciò che fa per te.",
    },
    rootFolders: {
      title: "4 Modalità di privacy",
      description: "Controlla i tuoi dati. Scegli tra anonimo e collaborativo:",
      private: {
        name: "Privato",
        suffix: "Spazio di lavoro sincronizzato",
      },
      incognito: {
        name: "Incognito",
        suffix: "Cronologia solo nel browser",
      },
      shared: {
        name: "Condiviso",
        suffix: "Collaborazione del team",
      },
      public: {
        name: "Pubblico",
        suffix: "Forum aperto",
      },
    },
    incognitoFolder: {
      name: "Incognito",
      suffix: "Cartella",
      description:
        "La cronologia in incognito resta nel tuo browser. I tuoi messaggi passano dal nostro server al fornitore di IA per ottenere una risposta. Non salviamo mai quei messaggi. Conserviamo temporaneamente i file multimediali generati per motivi tecnici. Non serve un account.",
      note: "Senza account • Cronologia solo nel browser",
    },
    publicFolder: {
      name: "Pubblico",
      suffix: "Cartella",
      description:
        "Forum IA aperto. Parla con l'IA e con persone reali. Decidi tu cosa leggere. Rimuoviamo solo ciò che viola la legge o i nostri termini.",
      note: "Senza account • Libertà di parola • Discussioni della community",
    },
    privateFolder: {
      name: "Privato",
      suffix: "Cartella",
      description:
        "Il tuo spazio personale con l'IA. Sincronizzato su tutti i dispositivi e organizzato in sottocartelle. Porta avanti progetti a lungo termine, salva ricerche e accedi ovunque.",
      authPrompt: "Richiede un account:",
      login: "Accedi",
      signUp: "Registrati",
    },
    sharedFolder: {
      name: "Condiviso",
      suffix: "Cartella",
      description:
        "Collaborazione controllata. Condividi singole conversazioni via link con permessi granulari. Ideale per progetti di team, feedback di esperti o ricerca collaborativa.",
      authPrompt: "Richiede un account:",
      login: "Accedi",
      signUp: "Registrati",
    },
    newChatButton: {
      title: "Avvia nuova conversazione",
      description:
        "Clicca qui per aprire una nuova chat. Tutte le conversazioni si salvano in automatico nella cartella corrente.",
      tip: "Ogni cartella mantiene la sua cronologia di chat separata.",
    },
    sidebarLogin: {
      title: "Crea un account gratuito",
      description:
        "Sblocca le cartelle Private e Condivise, sincronizza tutti i dispositivi e salva modelli e skill preferiti. Incognito e Pubblico restano disponibili senza account.",
      tip: "Resta anonimo o sincronizza tutto. Scegli tu.",
    },
    subscriptionButton: {
      title: "Crediti e abbonamento",
      description:
        "Tutto ciò che offre ChatGPT più modelli senza censura, forum pubblico e privacy reale. {{credits}} crediti ogni mese per {{price}}. Tutti i modelli inclusi.",
      tip: "Un solo abbonamento. Modelli tradizionali e senza censura.",
    },
    chatInput: {
      title: "Scrivi il tuo messaggio",
      description:
        "Scrivi nel campo di testo e premi Invio per mandare il messaggio all'IA.",
      tip: "Premi Shift+Enter per andare a capo senza inviare.",
    },
    voiceInput: {
      title: "Registrazione vocale",
      description:
        "Clicca sul microfono per iniziare a registrare. Quando hai finito, scegli cosa fare:",
      options: {
        transcribe:
          "Trascrivi in testo: converte la voce in testo modificabile",
        sendAudio: "Invia come voce: l'IA ascolta la tua vera voce",
        pauseResume: "Metti in pausa o riprendi la registrazione quando vuoi",
      },
    },
    callMode: {
      title: "Modalità di chiamata",
      description:
        "Attiva conversazioni voce a voce. Quando è attiva, l'IA legge le risposte ad alta voce in automatico.",
      tip: "Perfetta per parlare a mani libere. Attivala o disattivala per singolo modello.",
    },
    complete: {
      title: "Sei pronto!",
      description:
        "Ora hai accesso a modelli IA tradizionali e senza censura, più modalità di privacy e pieno controllo sui tuoi dati. Liberati dalla censura IA. Inizia a chattare!",
      help: "Serve aiuto? Chiedi a qualsiasi modello, sono qui per aiutarti.",
    },
    authUnlocked: {
      unlocked: "Cartella sbloccata!",
      privateDescription:
        "La tua cartella Privata è ora attiva. Tutte le chat si sincronizzano tra i dispositivi e restano ordinate nelle sottocartelle.",
      privateNote: "Perfetto per progetti in corso e ricerca personale.",
      sharedDescription:
        "Cartella Condivisa sbloccata! Crea conversazioni e condividile via link con controllo granulare dei permessi.",
      sharedNote:
        "Ideale per la collaborazione di team e ottenere feedback esperti.",
    },
    buttons: {
      back: "Indietro",
      close: "Chiudi",
      last: "Fine",
      next: "Avanti",
      skip: "Salta tour",
    },
  },
};
