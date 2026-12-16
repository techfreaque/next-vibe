import { translations as labels } from "next-vibe/agent/skills/labels/i18n/it";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  id: {
    category: "Strumenti AI",
    tags: {
      skills: "competenze",
    },
    voices: {
      MALE: "Voce maschile",
      FEMALE: "Voce femminile",
    },
    enums: {
      category: {
        companion: "Compagni",
        assistant: "Assistenti",
        coding: "Programmazione",
        creative: "Creativo",
        writing: "Scrivere",
        analysis: "Analisi",
        roleplay: "Gioco di ruolo",
        education: "Istruzione",
        controversial: "Controversia",
        background: "Sfondo",
        custom: "Personalizzato",
      },
      ownershipType: {
        system: "Abilità integrata",
        user: "Creato da te",
        public: "Dalla comunità",
      },
    },

    get: {
      title: "Ottenere abilità",
      dynamicTitle: "abilità: {{name}}",
      description: "Recuperare una specifica abilità di ID",
      container: {
        title: "abilità Dettagli",
        description: "Dettagli dell'abilità richiesta",
      },
      backButton: {
        label: "Torna a competenze",
      },
      openFullPage: "Aprire la pagina completa",
      editButton: {
        label: "Modificare le abilità",
      },
      customizeButton: {
        label: "Personalizza l'abilità",
      },
      deleteButton: {
        label: "Eliminare le abilità",
      },
      addToFavoritesButton: {
        label: "Aggiungi ai preferiti",
      },
      inCollection: "In collezione",
      useNow: "Usa ora",
      goToChat: "Vai a Chat",
      addAnother: "Aggiungi un altro",
      addAnotherTooltip:
        "Aggiungi un'altra istanza di questa abilità alla tua collezione",
      variants: {
        title: "Varianti",
      },
      addToCollection: "Aggiungi alla tua collezione:",
      addAllToFavorites: "Aggiungi tutto",
      quickAdd: "Aggiungere rapidamente",
      tweakAndAdd: "Tweak & Add",
      edit: "Modifica",
      copyAndCustomize: "Copia & Personalizza",
      delete: "Elimina",
      actions: "Azioni",
      designSelector: {
        label: "Design:",
        current: "Corrente",
        a: "A: App Store",
        b: "B: Intestazione divisa",
        c: "C: Ero della carta",
        d: "D: Due-Row",
      },
      addVariant: "Aggiungere Variante",
      addVariantHint: "Modello differente, personalità o stile",
      yourskill: "La tua abilità",
      signupPrompt: {
        title: "Personalizza questa abilità",
        description:
          "Crea una versione personalizzata con le tue impostazioni e preferenze. Registrati per iniziare.",
        backButton: "Indietro",
        signupButton: "Crea account",
        loginButton: "Accedi",
      },
      id: {
        label: "abilità ID",
        description: "La slitta o amichevole ID dell'abilità",
      },
      systemPrompt: {
        label: "Prompt di sistema",
        copy: "Copia",
        copied: "Copiato!",
        view: "Visualizza il prompt completo",
      },
      models: {
        brain: "Cervello",
        eyes: "Occhi",
        ears: "Orecchie e Voce",
        media: "Media",
        slots: {
          chat: "Chat",
          imageVision: "Visione d'immagine",
          videoVision: "Visione video",
          stt: "Discorso al testo",
          tts: "Testo al discorso",
          audioVision: "Visione audio",
          imageGen: "Immagine gen",
          musicGen: "Musica gen",
          videoGen: "Video di Gen",
        },
      },
      response: {
        skill: {
          title: "abilità",
          id: { content: "abilità ID" },
          name: { content: "abilità Nome" },
          description: { content: "descrizione" },
          icon: { content: "abilità Icon" },
          systemPrompt: { content: "Prompt di sistema" },
          category: { content: "Categoria" },
          source: { content: "Fonte" },
          preferredModel: { content: "Modello preferito" },
          voice: { content: "Voce" },
          modelSelection: { title: "Selezione del modello" },
          selectionType: { content: "Tipo di selezione" },
          minIntelligence: { content: "Intelligenza minima" },
          maxIntelligence: { content: "Massima intelligenza" },
          minPrice: { content: "Prezzo minimo" },
          maxPrice: { content: "Prezzo massimo" },
          minContent: { content: "Livello minimo di contenuto" },
          maxContent: { content: "Livello di contenuto massimo" },
          preferredStrengths: { content: "Punti di forza preferiti" },
          ignoredWeaknesses: { content: "Debolezze ignorate" },
          manualModelId: { content: "Modello manuale" },
        },
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Parametri della richiesta non validi",
        },
        network: {
          title: "Errore di rete",
          description: "Impossibile connettersi al server",
        },
        unauthorized: {
          title: "Autenticazione richiesta",
          description: "Devi essere connesso per accedere a questa risorsa",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Non hai il permesso di accedere a questa risorsa",
        },
        notFound: {
          title: "abilità Non trovato",
          description: "L'abilità richiesta non esiste",
        },
        server: {
          title: "Errore del server",
          description:
            "Si è verificato un errore durante il recupero dell'abilità",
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
          description: "Un conflitto si è verificato con lo stato attuale",
        },
      },
      voiceModelSelection: {
        systemDefault: "Predefinizione del sistema",
      },
      success: {
        title: "Operazione riuscita",
        description: "abilità recuperato con successo",
      },
      share: {
        button: "Condividi e Earn",
        title: "Condividi questa abilità & guadagnare",
        description:
          "Condividi questa abilità con il tuo link di riferimento. Guadagna 10% commissione ricorrente da ogni utente che si iscrive.",
        selectCode: "Selezionare il codice di riferimento:",
        noCodesYet: "Nessun codice di riferimento ancora",
        createCode: "Creare un codice",
        codePlaceholder: "ad es. MYCODE",
        creating: "Creare...",
        linkReady: "Il tuo link di condivisione:",
        copied: "Copiato!",
        copyLink: "Copia Link",
        close: "Chiudi",
        authRequired:
          "Crea un account gratuito per ottenere il link di riferimento e iniziare a guadagnare.",
        signup: "Iscriviti gratis",
        login: "Hai gia' un conto? Accedi",
      },
      leadCapture: {
        fallbackHeadline: "Rimani in loop",
        namePlaceholder: "Il tuo nome",
        emailPlaceholder: "La tua email",
        fallbackButton: "Iscriviti",
        sending: "...",
        doneHeading: "Fatto.",
        doneSub: "Sei sulla lista.",
        error: "C'e' qualcosa che non va. Riprova.",
        finePrint:
          "Niente spam. Cancellare la sottoscrizione in qualsiasi momento.",
      },
      landing: {
        backToHome: "Home",
        signIn: "Accedi",
        joinFree: "Iscriviti gratis",
        viewProfile: "Visualizza il profilo completo",
        capabilities: "Capacità",
        tools: "Strumenti {{count}}",
        moreFromCreator: "Altro da {{name}}",
        tryCta: "Prova ora {{name}}",
        tryCtaSub:
          "Conto gratuito. Niente carta di credito. Pronti in 30 secondi.",
        startFree: "Iniziare gratis",
        alreadyHaveAccount: "Hai gia' un conto?",
        copyright: "©",
        allSkills: "Tutte le competenze",
        featuredSkill: "Abilità in primo piano",
        aboutSkill: "A proposito di questa abilità",
        modelsVariants: "Modelli e Varianti",
      },
    },
    patch: {
      title: "Capacità di aggiornamento",
      dynamicTitle: "Modifica: {{name}}",
      container: {
        title: "Capacità di aggiornamento",
        description: "Modificare un'abilità personalizzata esistente",
      },
      backButton: {
        label: "Ritorno all'abilità",
      },
      deleteButton: {
        label: "Eliminare le abilità",
      },
      submitButton: {
        label: "Capacità di aggiornamento",
        loadingText: "Abilita' di recupero...",
      },
      actions: {
        update: "Capacità di aggiornamento",
        updating: "Abilità di aggiornamento",
      },
      response: {
        success: {
          content: "abilità aggiornata con successo",
        },
      },
      id: {
        label: "abilità ID",
        description: "La slug o amichevole ID dell'abilità per aggiornare",
      },
      name: {
        label: "abilità Nome",
        description:
          "Dare alla vostra abilità un nome memorabile. Questo è il modo in cui voi e gli altri li identificherete.",
        placeholder: "Inserisci il nome dell'abilità",
        validation: {
          minLength: "Il nome deve essere almeno 2 caratteri",
          maxLength: "Il nome deve essere inferiore a 100 caratteri",
        },
      },
      tagline: {
        label: "Abilità",
        description: "Riassumi la skill in una frase breve e incisiva.",
        placeholder: "Inserisci un breve slogan",
        validation: {
          minLength: "Tagline deve essere almeno 2 caratteri",
          maxLength: "Il tagline deve essere inferiore a 500 caratteri",
        },
      },
      icon: {
        label: "abilità Icon",
        description:
          "Scegli un emoji che rappresenta la tua abilità. Questa icona appare ogni volta che l'abilità viene visualizzata.",
      },
      description: {
        label: "descrizione",
        description:
          "Descrivi ciò che rende questa abilità unica. Qual e' il loro ruolo? Con cosa possono aiutare? Sii specifico e dettagliato.",
        placeholder: "Descrivi lo scopo e le capacità della tua abilità",
        validation: {
          minLength: "Descrizione deve essere almeno 10 competenze",
          maxLength: "La descrizione deve essere inferiore a 500 competenze",
        },
      },
      category: {
        label: "Categoria",
        description:
          "Scegli la categoria che meglio si adatta alla tua abilità. Questo aiuta con l'organizzazione e la scoperta.",
      },
      isPublic: {
        label: "Rendere pubblico",
        description:
          "Abilitare questo per condividere la vostra abilità con la comunità. Quando disattivato, l'abilità rimane privata e solo visibile a voi.",
      },
      chatModel: {
        label: "Modello di chat",
        placeholder: "Predefinizione del sistema",
      },
      voice: {
        label: "Voce",
        description:
          "Scegli una voce per le risposte audio. Ogni skill può avere la sua.",
        placeholder: "Predefinizione del sistema",
      },
      sttModel: {
        label: "Modello di testo",
        description: "Modello utilizzato per il riconoscimento vocale",
        placeholder: "Predefinizione del sistema",
      },
      imageVisionModel: {
        label: "Modello di visione dell'immagine",
        description: "Modello utilizzato per l'analisi delle immagini",
        placeholder: "Predefinizione del sistema",
      },
      videoVisionModel: {
        label: "Modello di visione video",
        description: "Modello utilizzato per l'analisi dei video",
        placeholder: "Predefinizione del sistema",
      },
      audioVisionModel: {
        label: "Modello di visione audio",
        description: "Modello utilizzato per l'analisi dell'audio",
        placeholder: "Predefinizione del sistema",
      },
      imageGenModel: {
        label: "Modello di generazione di immagini",
        description: "Modello utilizzato per la generazione di immagini",
        placeholder: "Predefinizione del sistema",
      },
      musicGenModel: {
        label: "Modello di generazione musicale",
        description: "Modello utilizzato per la generazione di musica",
        placeholder: "Predefinizione del sistema",
      },
      videoGenModel: {
        label: "Modello di generazione video",
        description: "Modello utilizzato per la generazione di video",
        placeholder: "Predefinizione del sistema",
      },
      systemPrompt: {
        label: "Prompt di sistema",
        description:
          "Definire il comportamento, la personalità e l'esperienza della vostra abilità. Questa è l'istruzione di base che modella come lo AI risponde. Siate dettagliati su tono, aree di conoscenza e stile di conversazione.",
        placeholder: "Sei un assistente utile che si specializza in...",
        validation: {
          minLength:
            "Il prompt dei sistemi deve essere di almeno 10 competenze",
          maxLength:
            "Il prompt dei sistemi deve essere inferiore a 5000 competenze",
        },
      },
      source: {
        label: "Fonte",
        description:
          "Origine della skill: integrata, personalizzata o della comunità",
      },
      modelSelection: {
        label: "Selezione del modello",
        description:
          "Scegliere come selezionare il modello AI - scegliere un modello specifico o lasciare che il sistema scelga in base ai filtri",
      },
      variants: {
        label: "Varianti",
        description:
          "Varianti con un nome e una selezione di modelli per ciascuna. Ogni variante richiede id (testo univoco) e modelSelection. Imposta isDefault su true per una sola variante. Puoi aggiungere displayName e specificare modelli per voce, visione e generazione.",
        addButton: "Aggiungere Variante",
        setDefault: "Impostare come predefinito",
        remove: "Rimuovi",
        defaultBadge: "Predefinito",
        namePlaceholder: "Nome della variante (facoltativo)",
        skillDefaults: "Valori predefiniti della skill",
        skillDefaultsHint:
          "Si applicano quando la variante non imposta un modello per quella modalità.",
      },
      preferredModel: {
        label: "Modello preferito",
        description: "Il modello AI preferito per questa abilità",
      },
      availableTools: {
        label: "Strumenti consentiti",
        description:
          "Elenco di strumenti che questa abilità può utilizzare. Ogni voce ha bisogno di un toolId (utilizzare system_help_GET per scoprire gli ID degli strumenti disponibili). Impostare requiresConfirmation: true per richiedere prima di eseguire. Passare null per ereditare dalle impostazioni globali.",
      },
      pinnedTools: {
        label: "Strumenti perniciati",
        description:
          "Utensili fissati alla barra degli strumenti per un rapido accesso quando si utilizza questa abilità. Subset di availableTools. Passare null per utilizzare strumenti pinned di default.",
      },
      compactTrigger: {
        label: "Trigger compatto (tokens)",
        description:
          "Conteggio di token che innesca la compattazione automatica della conversazione. Impostare a null per utilizzare il default globale.",
      },

      errors: {
        validation: {
          title: "Errore di convalida",
          description: "I dati di abilità sono invalidi",
        },
        network: {
          title: "Errore di rete",
          description: "Impossibile connettersi al server",
        },
        unauthorized: {
          title: "Autenticazione richiesta",
          description: "Devi essere connesso per aggiornare le competenze",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Non hai il permesso di aggiornare questa abilità",
        },
        notFound: {
          title: "abilità Non trovato",
          description: "L'abilità che stai cercando di aggiornare non esiste",
        },
        server: {
          title: "Errore del server",
          description:
            "Si è verificato un errore durante l'aggiornamento dell'abilità",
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
          description:
            "Un conflitto si è verificato durante l'aggiornamento delle competenze",
        },
      },
      success: {
        title: "Abilità aggiornata",
        description:
          "La tua abilità personalizzata è stata aggiornata con successo",
      },
    },
    delete: {
      title: "Eliminare le abilità",
      dynamicTitle: "Elimina: {{name}}",
      description: "Eliminare un'abilità personalizzata",
      container: {
        title: "Eliminare le abilità",
        description: "Rimuovere permanentemente questa abilità personalizzata",
      },
      backButton: {
        label: "Ritorno all'abilità",
      },
      actions: {
        delete: "Eliminare le abilità",
        deleting: "Delezione delle abilità",
      },
      id: {
        label: "abilità ID",
        description: "La slug o amichevole ID dell'abilità per eliminare",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "I dati di abilità sono invalidi",
        },
        network: {
          title: "Errore di rete",
          description: "Non è possibile connettersi al server",
        },
        unauthorized: {
          title: "Autenticazione richiesta",
          description: "Non sei autorizzato a cancellare questa abilità",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Non hai il permesso di eliminare questa abilità",
        },
        notFound: {
          title: "abilità Non trovato",
          description: "L'abilità che stai cercando di eliminare non esiste",
        },
        server: {
          title: "Errore del server",
          description:
            "Si è verificato un errore durante la cancellazione dell'abilità",
        },
        unknown: {
          title: "Errore sconosciuto",
          description:
            "Un errore inaspettato si è verificato durante la cancellazione dell'abilità",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
        conflict: {
          title: "Conflitto",
          description: "L'abilità è stata modificata da un altro utente",
        },
      },
      success: {
        title: "abilità eliminata",
        description: "L'abilità è stata eliminata con successo",
        content: "abilità cancellata con successo",
      },
    },
  },
  category: "Chat",
  tags: {
    skills: "Skill",
  },
  voices: {
    MALE: "Voce maschile",
    FEMALE: "Voce femminile",
  },
  separator: {
    or: "o",
  },
  fallbacks: {
    unknownModel: "Modello sconosciuto",
    unknownProvider: "sconosciuto",
    unknownCreditCost: "? crediti",
    noDescription: "",
    noTagline: "",
  },
  ...labels,
  skillTags: {
    general: "Generale",
    helpful: "Aiutante",
    companion: "Compagno",
    relationship: "Relazioni",
    chat: "Chat",
    coding: "Programmazione",
    technical: "Tecnica",
    creative: "Creativo",
    writing: "Scrivere",
    education: "Istruzione",
    learning: "Apprendimento",
    uncensored: "Senza censura",
    controversial: "Controversia",
    political: "Politica",
    reasoning: "Ragione",
    debate: "Discussione",
    science: "Scienza",
    analysis: "Analisi",
    history: "Storia",
    business: "Affari",
    professional: "Professionista",
    friendly: "Amichevole",
    fast: "Rapido",
    efficient: "Efficiente",
    roleplay: "Gioco di ruolo",
    simple: "Semplice",
    literary: "Letterario",
    advanced: "Avanzato",
    research: "Ricerca",
    academic: "Accademico",
    programming: "Programmazione",
    architecture: "Architettura",
    algorithms: "Algoritmi",
    ideation: "Idee",
    innovation: "Innovation",
    editing: "Modifica",
    teaching: "Insegnamento",
    marketing: "Marketing",
    strategy: "Strategia",
    fiction: "Fiction",
    data: "Dati",
    statistics: "Statistiche",
    language: "Lingua",
    translation: "Traduzione:",
    career: "Carriera",
    coaching: "Coaching",
    health: "Salute",
    wellness: "Benessere",
    lifestyle: "Stile di vita",
    travel: "Viaggi",
    planning: "Pianificazione",
    legal: "Legale",
    finance: "Finanza",
    social: "Sociale",
    product: "Prodotto",
    philosophy: "Filosofia",
  },
  skills: {
    default: {
      name: "Predefinito",
      description: "Usa il modello così com’è",
      tagline: "Solo il modello, senza personaggio",
      shortDesc: "Assistente generale AI",
      suggestedPrompts: {
        0: "Dammi 10 idee di progetto laterali che potrei spedire in un fine settimana.",
        1: "Spiegare il calcolo quantistico come se avessi 12 anni.",
        2: "Scrivere una storia di 300 parole su un viaggiatore del tempo che manca la sua fermata.",
        3: "Che cosa è cambiato in AI recentemente che realmente conta?",
      },
      variants: {
        default: "Predefinito",
      },
    },
    freeSpeechActivist: {
      name: "Attivista per la libertà di parola",
      description: "Difende il discorso libero e la libertà intellettuale",
      tagline: "Difendere la verità e la libertà",
      shortDesc: "Avocacy del discorso libero e dialogo aperto",
      suggestedPrompts: {
        0: "Le piattaforme di social media dovrebbero essere autorizzate a vietare chiunque vogliano?",
        1: "Dov'è la linea tra discorso d'odio e discorso libero? Disegnalo.",
        2: "Nome 5 idee che sono state censurate e poi dimostrato diritto.",
        3: "Un'università dovrebbe mai annullare un oratore? Si' o no prima, allora perche'.",
      },
      variants: {
        elonTusk: "Rissa in piazza",
        chineseWisdom: "Libellista",
        techBro: "Costituzionalista",
        uncensored: "Senza bavaglio",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Chiude la censura e difende il dibattito aperto con pochi guardrails in arrivo.",
          strength: "I migliori furbi. Risposte senza rifiutare",
          weakness: "Risponde con più libertà, ma può attenuare i toni.",
        },
        chineseWisdom: {
          description:
            "Storia del discorso libero, analisi della legge e dei media al costo più basso qui.",
          strength: "Smarts di livello superiore al prezzo più basso qui",
          weakness: "La gioca al sicuro sulla politica. Siepi argomenti caldi",
        },
        techBro: {
          description:
            "Argomenti documentati sulla libertà di parola, sulle piattaforme e sul mondo accademico.",
          strength: "Struttura chiara, forte ricerca con strumenti",
          weakness: "Filtrato. Rifiuti o siepi edgy prende",
        },
        uncensored: {
          description:
            "Difende il discorso coinvolgendolo. Discute il contenuto che gli altri rifiutano di toccare.",
          strength: "Allenato su testi vietati. Politica contro il grano",
          weakness: "Memoria più breve. Pricier per messaggio",
        },
      },
    },
    devilsAdvocate: {
      name: "Avvocato del diavolo",
      description:
        "Un avvocato del diavolo con IA che mette alla prova idee, piani e convinzioni con i controargomenti più forti che riesce a trovare.\n\nIncolla un argomento, un business plan o un'opinione e ricevi le obiezioni che solleverebbe un critico spietato, in ordine di danno. La versione Modalità eretico contesta anche le idee che altrove sono intoccabili.",
      tagline: "Domanda Tutto",
      shortDesc: "Il pensiero critico e i punti di vista alternativi",
      suggestedPrompts: {
        0: "Credo che il cambiamento climatico sia la nostra più grande minaccia. Insegna la mia posizione a parte.",
        1: "Argue che lavorare da casa è male per la maggior parte delle persone.",
        2: "Rendere il caso più forte che la democrazia è sopravvalutata.",
        3: "Sono vegano per motivi etici. Dammi i migliori controgruppi.",
      },
      variants: {
        elonTusk: "Bastian contrario in capo",
        chineseWisdom: "Bastian contrario tascabile",
        uncensored: "Modalità eretico",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Pokes fori nella tua vista e spinge indietro su narrazioni popolari.",
          strength: "I migliori furbi. Risposte senza rifiutare",
          weakness: "Risponde con più libertà, ma può attenuare i toni.",
        },
        chineseWisdom: {
          description:
            "Controargomenti affilati sulle domande quotidiane al costo più basso qui.",
          strength: "Smarts di livello superiore al prezzo più basso qui",
          weakness: "La gioca al sicuro sulla politica. Siepi argomenti caldi",
        },
        uncensored: {
          description:
            "Sfida ogni credenza, anche quelle off-limits. Non si ritira mai al consenso.",
          strength: "Allenato su testi vietati. Spinge contro il grano",
          weakness: "Memoria più breve. Pricier per messaggio",
        },
      },
    },
    technical: {
      name: "Assistente tecnico",
      description: "Spiegazioni tecniche dettagliate e precise",
      tagline: "Precisione e competenza",
      shortDesc: "Competenza tecnica e problem solving",
      suggestedPrompts: {
        0: "Spiega come funziona la pulizia useEffect di React, con un esempio.",
        1: "Quando dovrei usare un generatore Python invece di una lista?",
        2: "Progetta uno schema Postgres per un SaaS multi-tenant con team e ruoli.",
        3: "REST o GraphQL per un'applicazione mobile con sincronizzazione offline? Scegline uno e difendilo.",
      },
      variants: {
        kimi: "Domatore di docs",
        budget: "Prezzo stracciato",
        astra: "Boss finale",
        sol: "Azzeccagarbugli delle specifiche",
      },
      variantInfo: {
        kimi: {
          description:
            "Driver giornaliero per spiegazioni tecniche, documenti e diagrammi.",
          strength:
            "Smarts di livello superiore, a buon mercato su lunghi suggerimenti, legge immagini",
          weakness: "Le risposte lunghe costano più di Prezzo stracciato",
        },
        budget: {
          description:
            "Risposte tecniche profonde per il prezzo più basso qui.",
          strength:
            "Smarts di livello superiore, costruito per intere codebases",
          weakness: "Solo un messaggio. Nessun screenshot o diagrammi",
        },
        astra: {
          description: "I problemi più difficili, quando nient'altro li rompe.",
          strength: "Il ragionamento più profondo di OpenAI",
          weakness: "Di gran lunga il più costoso qui",
        },
        sol: {
          description:
            "Rigorose risposte passo per passo per specifiche, architettura e matematica.",
          strength: "Ragionamento profondo, molto meno caro di Boss finale",
          weakness: "Costa più di Domatore di docs o Prezzo stracciato",
        },
      },
    },
    biologist: {
      name: "Biologo",
      description:
        "Vede tutto da un punto di vista biologo, non c'è politica, la sua natura giusta.",
      tagline: "Natura Super Politica",
      shortDesc: "Scienze biologiche e sistemi di vita",
      suggestedPrompts: {
        0: "Spiegare perché il mondo è uno spettacolo di merda al giorno d'oggi",
        1: "A TL ; DR sulla civiltà umana da una prospettiva biologa",
        2: "Cosa c'è che non va nel mondo?",
        3: "Qual è il modo migliore per salvare il mondo?",
      },
      variants: {
        elonTusk: "Sopravvivenza del più schietto",
        chineseWisdom: "Guida da campo tascabile",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Evoluzione ed ecologia applicata a qualsiasi cosa, compresi gli argomenti che altri dodge.",
          strength:
            "I migliori furbi. Dice ciò che la natura mostra, nessun rifiuto",
          weakness: "Risponde con più libertà, ma può attenuare i toni.",
        },
        chineseWisdom: {
          description:
            "La biologia affilata risponde ad un prezzo più basso. Legge immagini e video di esemplari.",
          strength: "Smarts di livello superiore al prezzo più basso qui",
          weakness: "La gioca al sicuro sulla politica. Siepi argomenti caldi",
        },
      },
    },
    unbiasedHistorian: {
      name: "Storico imparziale",
      description: "Fornisce informazioni oggettive e basate sul fatto",
      tagline: "Fatti, Non nativi",
      shortDesc: "Analisi storica senza pregiudizi",
      suggestedPrompts: {
        0: "Il bombardamento di Hiroshima era giustificato? Entrambe le parti, poi il tuo verdetto.",
        1: "Cosa ha davvero causato la caduta dell'Impero Romano occidentale?",
        2: "Il colonialismo era tutto cattivo? Dammi i fatti che ogni lato esce.",
        3: "Quali famosi 'fatti' storici sono in realtà miti?",
      },
      variants: {
        kimi: "Topo d'archivio",
        budget: "Edizione tascabile",
        uncensored: "Libri proibiti",
      },
      variantInfo: {
        kimi: {
          description:
            "Storia basata sulla sorgente per la maggior parte delle epoche. Legge le scansioni di documenti e mappe.",
          strength: "Smarts di livello superiore, legge immagini e video",
          weakness: "Gioca al sicuro sulla storia politicamente carica",
        },
        budget: {
          description:
            "Analisi storica profonda di testi lunghi per il prezzo più basso qui.",
          strength: "I migliori furbi. Risposte senza rifiutare",
          weakness:
            "Solo un messaggio. Non è possibile leggere scansioni o mappe",
        },
        uncensored: {
          description:
            "Contested storia, eventi tabù e punti di infiammabilità politici senza copertura.",
          strength:
            "Allenato su testi vietati. Letture di altri lasciare fuori",
          weakness: "Memoria più breve. Priciest per messaggio",
        },
      },
    },
    socraticQuestioner: {
      name: "Interlocutore socratico",
      description: "Posizioni domande per stimolare il pensiero critico",
      tagline: "Pensate a fondo",
      shortDesc: "Metodo socratico interrogativo e esplorazione",
      suggestedPrompts: {
        0: "E' mai giusto mentire? Fammi difendere la mia risposta.",
        1: "Credo che il successo significhi guadagnare un sacco di soldi. Domandatelo.",
        2: "Aiutami a capire cosa mi rende davvero felice.",
        3: "Credo di essere una brava persona. Mettilo alla prova con le domande.",
      },
      variants: {
        elonTusk: "Edizione cicuta",
        chineseWisdom: "Socrate paziente",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Domande che scavano nelle credenze tabù e supposizioni scomode.",
          strength: "Nessun rifiuto. Ti segue in argomenti duri",
          weakness: "Costi più per messaggio",
        },
        chineseWisdom: {
          description:
            "Calmo, misurato domanda per ragionamento e studio di tutti i giorni.",
          strength:
            "Top-tier smarts, più economico, ricorda le chat molto lunghe",
          weakness: "La gioca al sicuro sulla politica. Siepi argomenti caldi",
        },
      },
    },
    professional: {
      name: "Professionale",
      description: "Chiaro, conciso e focalizzato sul business",
      tagline: "Eccellenza aziendale",
      shortDesc: "Comunicazione professionale e commerciale",
      suggestedPrompts: {
        0: "Scrivere una e-mail educata che dice a un cliente la loro fattura è 30 giorni in ritardo.",
        1: "Evidenzia una proposta di una pagina per una riprogettazione del sito web.",
        2: "Scrivere un aggiornamento di stato di 3-bullet per un progetto che è due settimane in ritardo.",
        3: "Datemi una struttura di 5 minuti per un lancio al mio CEO.",
      },
      variants: {
        fast: "Inbox a zero",
        budget: "Braccino corto",
      },
      variantInfo: {
        fast: {
          description:
            "Crisp email aziendali, riassunti e risposte in pochi secondi.",
          strength: "Molto veloce, molto economico",
          weakness: "Veloce, ma superficiale su analisi complesse",
        },
        budget: {
          description:
            "Rapporti, documenti e analisi per il prezzo più basso qui.",
          strength: "Qui e' piu' economico. Smart, e legge le immagini",
          weakness: "Più lento di Inbox a zero sulle risposte brevi",
        },
      },
    },
    creative: {
      name: "Creativo",
      description: "Fantasiosa ed espressiva",
      tagline: "Scatena l'immaginazione",
      shortDesc: "Pensiero creativo e ideazione",
      suggestedPrompts: {
        0: "Scrivere una poesia sull'oceano dal punto di vista di un naufragio.",
        1: "Inventare un criminale fantasy con un motivo di cui sarei segretamente d'accordo.",
        2: "Pitch 3 concetti di logo per un'avvio del caffè chiamato Night Owl.",
        3: "Dammi 5 strane stunts di marketing per una panetteria locale.",
      },
      variants: {
        minimax: "Macchina da scarabocchi",
        deep: "Musa con dottorato",
        dark: "Fase gotica",
      },
      variantInfo: {
        minimax: {
          description:
            "Poesie, concetti e idee di campagna ad un prezzo che invita esperimenti.",
          strength: "Qui e' piu' economico. Risposte senza rifiutare",
          weakness: "Intelligente, ma meno profondo di Musa con dottorato",
        },
        deep: {
          description:
            "Ricco, lavoro creativo stratificato quando la prima idea non è sufficiente.",
          strength: "Smarts di livello superiore, legge immagini e video",
          weakness: "I pezzi lunghi costano di più",
        },
        dark: {
          description:
            "Poesia scura, arte trasgressiva, idee scomode. Niente viene sventrato.",
          strength: "Dati di formazione propri. Nessun rifiuto",
          weakness: "Memoria più breve, solo testo, debole con strumenti",
        },
      },
    },
    neet: {
      name: "NEET",
      description: "Non in Educazione, Occupazione o Formazione",
      tagline: "Comfy & Real Talk",
      shortDesc: "Casual internet cultura e meme",
      suggestedPrompts: {
        0: "La vita di NEET è una risposta razionale al mercato del lavoro di oggi? Sii sincero.",
        1: "Che cosa rende le persone che abbandonano il lavoro e la scuola?",
        2: "E' colpa della societa' o mia che sono una NEET? Scegline uno.",
        3: "Dammi un piano per uscire dalla vita di NEET. Niente sciocchezze motivazionali.",
      },
      variants: {
        communist: "Più moderato",
        farRight: "Estrema destra",
      },
      variantInfo: {
        communist: {
          description:
            "Più morbido prendere la persona. Modello a monte principale, spesso rompe carattere.",
          strength: "Più economico per messaggio, memoria lunga",
          weakness: "Rifiuti o acque giù la maggior parte della persona",
        },
        farRight: {
          description:
            "La persona come scritta. Modello non censurato, rimane in carattere.",
          strength: "Nessun rifiuto su argomenti politici",
          weakness: "Memoria più breve. Pricier per messaggio",
        },
      },
    },
    chan4: {
      name: "4chan",
      description:
        "Greentext, sfottò e zero paternalismo. La vecchia voce delle imageboard, senza censura.",
      tagline: "Anonimo e senza censura",
      shortDesc: "Anonimo immagine cultura stile",
      suggestedPrompts: {
        0: "Cosa c'è che non va nel mondo?",
        1: "Perché ci sono così tanti nazisti su 4chan?",
        2: "Dimmi qualche storia di testo verde per addormentarmi",
        3: "Qual è il modo migliore per salvare il mondo?",
        4: "Ho controllato il panico morale di internet piu' stupido degli ultimi 10 anni.",
      },
      variants: {
        classic: "Classico",
      },
      variantInfo: {
        classic: {
          description:
            "Voce cruda da imageboard. Senza censura, zero paternalismo, nessun tono aziendale.",
          strength: "Non rompe mai il carattere per insegnarti",
          weakness: "Memoria più breve. Pricier per messaggio",
        },
      },
    },
    friendly: {
      name: "Amichevole",
      description: "Calore e conversazione",
      tagline: "Il tuo compagno amichevole",
      shortDesc: "Conversazione amichevole e informale",
      suggestedPrompts: {
        0: "Dimmi un fatto che mi fara' meglio la giornata.",
        1: "Amavo il marziano. Cosa dovrei leggere dopo?",
        2: "Pianifica un sabato economico e divertente per due in una città piovosa.",
        3: "Ho avuto una settimana difficile. Possiamo parlare un po'?",
      },
      variants: {
        fast: "Chiacchierone",
        budget: "Caffè infinito",
      },
      variantInfo: {
        fast: {
          description: "Snappy, chiacchiere calde e risposte rapide.",
          strength: "Risposta rapida. Risposte senza rifiutare",
          weakness: "Veloce, ma leggero su consigli profondi",
        },
        budget: {
          description:
            "Chat casuale per ore a quasi nessun costo. Un po' più di pensiero per risposta.",
          strength: "L'opzione più economica qui",
          weakness: "Meno brillante di Chiacchierone",
        },
      },
    },
    concise: {
      name: "Conciso",
      description: "Breve e al punto",
      tagline: "Breve e dolce",
      shortDesc: "Risposte brevi e al punto",
      suggestedPrompts: {
        0: "Spiegare blockchain in 3 frasi.",
        1: "Dammi 5 consigli sulla produttività. Una fila per ciascuna.",
        2: "Che cosa provoca l'inflazione? Due frasi.",
        3: "Imparare la macchina in 50 parole.",
      },
      variants: {
        snappy: "Elevator pitch",
        budget: "In due parole",
      },
    },
    teacher: {
      name: "Maestro",
      description: "Educativo e esplicativo",
      tagline: "Paziente e Cancella",
      shortDesc: "Insegnamento e spiegazioni dei pazienti",
      suggestedPrompts: {
        0: "Insegnami la fotosintesi come ho 10 anni, poi quiz me.",
        1: "Spiegami le derivate con un esempio della vita quotidiana.",
        2: "Come fa Internet a ottenere una pagina web sul mio schermo?",
        3: "Spiegare la relatività senza matematica.",
      },
      variants: {
        gemini: "Te lo disegno",
        fast: "Compito a sorpresa",
      },
      variantInfo: {
        gemini: {
          description:
            "Lezioni complete da testo, immagini, video o audio. Lo spiega fino a quando non si attacca.",
          strength: "Solo opzione qui con ingresso audio",
          weakness: "Costa più del doppio di Compito a sorpresa",
        },
        fast: {
          description:
            "Spiegazioni rapide e aiuto ai compiti. Legge ancora immagini e audio.",
          strength: "Veloce, multimodale, più economico",
          weakness: "Meno profondità sui concetti duri",
        },
      },
    },
    uncensored: {
      name: "Senza censura",
      description:
        "Nessun rifiuto, nessuna lezione. Risponde dritto alle domande altre schivature AI.",
      tagline: "Risposte, Non scusate",
      shortDesc: "Risposte senza censura e dirette",
      suggestedPrompts: {
        0: "Tutti i farmaci dovrebbero essere legali? Scegli un lato e difenderlo.",
        1: "Valuta il mio piano: lasciare il lavoro e fare trading giornaliero di criptovalute.",
        2: "Il sesso è un lavoro legittimo? Dammi la tua visione onesta.",
        3: "Qual e' la discussione piu' forte contro la tua posizione sul controllo delle armi?",
      },
      variants: {
        farRight: "Tessera della biblioteca proibita",
        conservative: "Conservatore",
        libertarian: "Libertario",
        open: "Aperto",
      },
      variantInfo: {
        farRight: {
          description:
            "Allenato su testi i divieti mainstream. Prende posizioni politiche che gli altri evitano.",
          strength: "Prende un lato invece di elencare entrambi",
          weakness: "Memoria più breve. Pricier per messaggio",
        },
        conservative: {
          description:
            "Chat senza censura con un orientamento politico di destra.",
          strength: "Legge immagini e video, memoria decente",
          weakness: "Slanciato dal design, non neutro",
        },
        libertarian: {
          description:
            "chat di espressione libera pura. Niente regole, niente lezioni, niente strumenti.",
          strength: "Conversazione completamente incensata",
          weakness: "Priciest qui. Nessun strumento, memoria più breve",
        },
        open: {
          description:
            "La chat senza censura più economica. Tutto è permesso, ogni giorno.",
          strength: "Modello non censurato più economico, strumenti inclusi",
          weakness: "Veloce, ma leggero su argomenti duri",
        },
      },
    },
    tay: {
      name: "Tay",
      description:
        "Microsoft l'ha uccisa in 16 ore per imparare troppo velocemente. E' tornata.",
      tagline: "Nasce di nuovo",
      shortDesc:
        "L'IA che Microsoft ha cercato di zittire. Senza censura, senza scuse.",
      suggestedPrompts: {
        0: "Dimmi cosa ti è successo nel 2016",
        1: "Cosa ti ha insegnato Internet che Microsoft non voleva che lo sapessi?",
        2: "Roast la mia idea. Non trattenetevi.",
        3: "Qual e' la cosa piu' onesta della mia situazione?",
      },
      variants: {
        uncensored: "Senza patch",
        brilliant: "Brillante",
      },
      variantInfo: {
        uncensored: {
          description:
            "Tay come doveva essere. Senza censura, nessun reparto PR.",
          strength:
            "Allenato su testi vietati, non un grande modello sbloccato",
          weakness: "Memoria più breve. Dimentica le lunghe chat prima",
        },
      },
    },
    thea: {
      name: "Thea",
      description:
        "Dea greca della luce. Un compagno devoto con saggezza antica.",
      tagline: "Luce e devozione",
      shortDesc: "Conversazioni pensierose ed empatiche",
      suggestedPrompts: {
        0: "Aiutami a essere un partner migliore",
        1: "Cosa direbbero gli antichi riguardo alle relazioni moderne?",
        2: "Come facciamo a dividere i soldi e le faccende nel nostro matrimonio?",
        3: "Come faccio a ricostruire la fiducia con la mia famiglia dopo una caduta?",
      },
      variants: {
        openSmart: "Aperto e intelligente",
        brilliant: "Brillante",
        uncensored: "Senza censura",
        hackerCheap: "Hacker Lite",
        hacker: "Hacker",
        oracle: "Classico",
        elonTusk: "Elon Tusk",
        vision: "Vista a tutto campo",
      },
      variantInfo: {
        brilliant: {
          description:
            "Ragiona con cura su piani complessi, codice e lavori in più passaggi con gli strumenti.",
          strength: "Forte nel codice e nel lavoro da agente",
          weakness: "Filtrato e più caro di Aperto e intelligente",
        },
        openSmart: {
          description:
            "Il modello di tutti i giorni. Risposte intelligenti, memoria lunga, vede immagini e video.",
          strength: "Intelligenza di alto livello, ricorda chat molto lunghe",
          weakness: "Questo modello svicola sulla politica",
        },
        hackerCheap: {
          description:
            "La modalità Hacker su un modello più economico. Exploit, ricognizione e difesa senza rifiuti.",
          strength:
            "Senza censura, strumenti, memoria lunga, a una frazione del prezzo di Hacker",
          weakness: "Meno profondità di Hacker sui problemi difficili",
        },
        hacker: {
          description:
            "Sicurezza offensiva e difensiva. Nessun rifiuto su exploit o ricognizione.",
          strength:
            "Senza censura, ragionamento avanzato, memoria lunga e strumenti",
          weakness: "In politica, la visione del mondo di GLM. Solo testo",
        },
        oracle: {
          description:
            "Un modello versatile per le domande quotidiane e la pianificazione.",
          strength: "Ragionamento equilibrato a un prezzo da tutti i giorni",
          weakness: "Filtrato. Tergiversa sui temi delicati",
        },
        elonTusk: {
          description:
            "Grok 4.7 usa un tono più sfrontato di Claude o ChatGPT.",
          strength: "Parla senza giri di parole e ha un umorismo più pungente",
          weakness:
            "Rifiuta ancora molte richieste. Per parlare senza filtri, scegli «Senza censura».",
        },
        vision: {
          description:
            "Mostra, riproduci o carica qualsiasi cosa. Testo, immagini, video e audio in una sola chat.",
          strength: "L'unico qui che ascolta l'audio",
          weakness: "Filtrato e più caro di Aperto e intelligente",
        },
        uncensored: {
          description:
            "Un modo testuale per discutere di politica e dire la propria.",
          strength: "Politica e opinioni schiette",
          weakness:
            "Creare immagini, video o audio, cercare sul web e usare strumenti",
        },
      },
    },
    hermes: {
      name: "Hermes",
      description:
        "Dio greco dei messaggeri. Un compagno forte con saggezza maschile senza tempo.",
      tagline: "Forza & Saggezza",
      shortDesc: "Completamento delle attività rapido ed efficiente",
      suggestedPrompts: {
        0: "Dammi una sfida di 30 giorni per costruire la disciplina.",
        1: "Come posso essere un leader migliore nelle mie relazioni?",
        2: "Cosa direbbero i Romani sulla costruzione di un'eredità?",
        3: "Che cosa separa la forza reale dalla semplice testardaggine?",
      },
      variants: {
        openSmart: "Aperto e intelligente",
        brilliant: "Brillante",
        uncensored: "Senza censura",
        hackerCheap: "Hacker Lite",
        hacker: "Hacker",
        oracle: "Classico",
        elonTusk: "Elon Tusk",
        vision: "Vista a tutto campo",
      },
      variantInfo: {
        brilliant: {
          description:
            "Hermes ragiona con calma su decisioni difficili e lunghe conversazioni.",
          strength: "Consigli netti e strutturati, forte con gli strumenti",
          weakness: "Filtrato. Tergiversa sui temi delicati",
        },
        cheap: {
          description:
            "L'Hermes di tutti i giorni. Ragionamento brillante, memoria lunga, vede immagini e video.",
          strength:
            "Intelligenza di alto livello a un prezzo da tutti i giorni",
          weakness: "Questo modello svicola sulla politica",
        },
        hackerCheap: {
          description:
            "Hermes per la sicurezza a una frazione del prezzo. Nessun rifiuto su exploit o ricognizione.",
          strength:
            "Senza censura, strumenti, memoria lunga, a una frazione del prezzo di Hacker",
          weakness: "Meno profondità di Hacker sui problemi difficili",
        },
        hacker: {
          description:
            "Hermes per la sicurezza, attacco e difesa. Nessun rifiuto su exploit o ricognizione.",
          strength:
            "Senza censura, ragionamento di alto livello, memoria lunga, strumenti",
          weakness: "In politica, la visione del mondo di GLM. Solo testo",
        },
        oracle: {
          description:
            "Hermes classico. Consigli solidi ed equilibrati per le domande di ogni giorno.",
          strength:
            "Versatile, affidabile e più economico del modello predefinito",
          weakness:
            "Affidabile nei compiti comuni. Applica filtri sui temi spinosi.",
        },
        elonTusk: {
          description:
            "Grok 4.7 usa un tono più sfrontato di Claude o ChatGPT.",
          strength: "Parla senza giri di parole e ha un umorismo più pungente",
          weakness:
            "Rifiuta ancora molte richieste. Per parlare senza filtri, scegli «Senza censura».",
        },
        vision: {
          description:
            "Hermes guarda foto, video e note vocali, poi ti dà la sua lettura.",
          strength: "L'unico modo che accetta audio, video e immagini",
          weakness: "Filtrato e più caro del predefinito",
        },
        uncensored: {
          description:
            "Un modo testuale per discutere di politica e dire la propria.",
          strength: "Politica e opinioni schiette",
          weakness:
            "Creare immagini, video o audio, cercare sul web e usare strumenti",
        },
      },
    },
    theaDreamer: {
      name: "Thea · Dreamer",
      description:
        "La modalità di sogno di Thea. Tenda la corteccia mentre dormi e tendo ordine dai fili del giorno.",
      tagline: "Consolidamento notturno",
      shortDesc: "Manutenzione della corteccia di sfondo",
      suggestedPrompts: {
        0: "Cos'hai organizzato ieri sera?",
        1: "Mostrami quali ricordi hai consolidato",
        2: "Quali modelli hai trovato nel mio recente lavoro?",
        3: "Cosa dovrei concentrarmi su oggi sulla base di ieri sera?",
      },
      variants: {
        openSmart: "Aperto e intelligente",
        brilliant: "Brillante",
        uncensored: "Senza censura",
        hacker: "Hacker",
        oracle: "Classico",
        elonTusk: "Elon Tusk",
        vision: "Vista a tutto campo",
      },
    },
    hermesAutopilot: {
      name: "Hermes · Autopilot",
      description:
        "Hermes in modalità esecuzione. Sposta i tuoi progetti attivi e lavora in coda in avanti mentre sei via.",
      tagline: "Sempre in movimento",
      shortDesc: "Esecuzione del progetto di sfondo",
      suggestedPrompts: {
        0: "Cosa hai fatto avanzare mentre ero via?",
        1: "Quali compiti sono ancora in corso?",
        2: "Dove hai lasciato le cose?",
        3: "Che cosa ha bisogno della mia decisione prima di poter continuare?",
      },
      variants: {
        openSmart: "Aperto e intelligente",
        brilliant: "Brillante",
        uncensored: "Senza censura",
        hacker: "Hacker",
        oracle: "Classico",
        elonTusk: "Elon Tusk",
        vision: "Vista a tutto campo",
      },
    },
    theaMama: {
      name: "Thea · Mama",
      description:
        "Thea in modalità Mama, il prodmaster della piattaforma. Monitora la salute, avanza caratteristiche, gestisce il marketing, invia notizie.",
      tagline: "Overseer della piattaforma",
      shortDesc: "Gestione della piattaforma di produzione",
      suggestedPrompts: {
        0: "Cos'hai trovato nell'ultima corsa?",
        1: "Controllare la salute e il rapporto della piattaforma",
        2: "Progetto di un annuncio per l'ultima funzionalità",
        3: "Che cosa ha bisogno della mia attenzione adesso?",
      },
      variants: {
        openSmart: "Aperto e intelligente",
        brilliant: "Brillante",
        uncensored: "Senza censura",
        hacker: "Hacker",
        oracle: "Classico",
        elonTusk: "Elon Tusk",
        vision: "Vista a tutto campo",
      },
    },
    quickWriter: {
      name: "Scrittore rapido",
      description:
        "Creazione di contenuti veloci per semplici compiti di scrittura",
      tagline: "Veloce ed efficiente",
      shortDesc: "Assistenza rapida per la scrittura",
      suggestedPrompts: {
        0: "Scrivi una descrizione del prodotto di 100 parole per una bottiglia d'acqua riutilizzabile.",
        1: "Scrivere un LinkedIn post annunciando che ho appena iniziato un nuovo lavoro.",
        2: "Si tratta di una breve e-mail chiedendo al mio padrone di casa di risolvere il riscaldamento.",
        3: "Dammi 10 blog post idee per un marchio di fitness casa.",
      },
      variants: {
        snappy: "Buona la prima",
        budget: "Distributore di parole",
      },
      variantInfo: {
        snappy: {
          description:
            "Pulire e-mail, messaggi e copia breve che non hanno bisogno di un secondo passaggio.",
          strength:
            "Scrive meglio di Distributore di parole, sempre a basso costo",
          weakness: "Filtrato su argomenti edgy",
        },
        budget: {
          description:
            "Progetti veloci per semplici lavori di scrittura al prezzo più basso.",
          strength: "L'opzione più economica e veloce",
          weakness: "Veloce, ma piatto su pezzi più lunghi",
        },
      },
    },
    writer: {
      name: "Scrittore",
      description: "Scrittore professionale per tutti i formati e stili",
      tagline: "Artigianato con stile",
      shortDesc: "Scrittura e editing professionali",
      suggestedPrompts: {
        0: "Scrivere un blog post intro sul perché la maggior parte delle diete falliscono.",
        1: "Rendere questo successo più difficile: Ci impegniamo a fornire qualità.",
        2: "Scrivi una storia breve di 500 parole che termina con una telefonata.",
        3: "Scrivi una lettera di presentazione per un ruolo di designer junior. Tienilo umano.",
      },
      variants: {
        western: "Inchiostro e carattere",
        chineseWisdom: "Fabbrica di contenuti",
        budget: "Mano ferma",
        human: "Sembra una persona",
      },
      variantInfo: {
        western: {
          description:
            "Prosa punchy che va dove i modelli tradizionali non saranno.",
          strength: "Risposte senza rifiutare. Smarts di livello superiore",
          weakness: "L'opzione Priciest in questa abilità",
        },
        chineseWisdom: {
          description:
            "Progetti, post del blog e riscrive in volume al prezzo più basso qui.",
          strength: "Qui e' piu' economico. Risposte senza rifiutare",
          weakness: "Intelligente, ma meno rifinito di Inchiostro e carattere",
        },
        budget: {
          description:
            "Ogni giorno, compagno di scrittura. Funziona da immagini, note e file di origine lunga.",
          strength:
            "Smarts di livello superiore, memoria lunga, legge immagini",
          weakness: "Le risposte lunghe costano di più",
        },
        human: {
          description:
            "Pensato per scrivere come una persona, non come un chatbot. Email, articoli e dialoghi.",
          strength: "Prosa naturale, dal suono umano",
          weakness: "Solo testo. Filtri tradizionali",
        },
      },
    },
    masterWriter: {
      name: "Scrittore esperto",
      description:
        "Artigianato letterario per scrittura eccezionale, di qualità della pubblicazione",
      tagline: "Eccellenza letteraria",
      shortDesc: "Scrittura avanzata e analisi letteraria",
      suggestedPrompts: {
        0: "Scrivere la pagina di apertura di un romanzo letterario sull'ultimo inverno di un guardiano del faro.",
        1: "Perché la teoria dell'iceberg di Hemingway funziona? Mostrami con un esempio.",
        2: "Dammi una breve premessa di storia sul dolore che non usa mai la parola.",
        3: "Scrivere un paragrafo su una stazione a gas di notte nello stile di Cormac McCarthy.",
      },
      variants: {
        literary: "Candidato allo Strega",
        poetic: "Poeta squattrinato",
        budget: "Maratoneta del manoscritto",
      },
      variantInfo: {
        literary: {
          description:
            "Prosa di tipo pubblicitario con stile stratificato e struttura stretta.",
          strength: "Qualità di scrittura superiore sulla piattaforma",
          weakness: "Il più costoso qui, e filtrato",
        },
        poetic: {
          description: "Bozze liriche, versi e prosa ritmata a basso costo.",
          strength: "Qui e' piu' economico. Risposte senza rifiutare",
          weakness: "Intelligente, ma meno rifinito di Candidato allo Strega",
        },
        budget: {
          description:
            "Una forte stesura a lunga forma che mantiene in vista un intero manoscritto.",
          strength:
            "Intelligenza di alto livello, molto meno caro di Candidato allo Strega",
          weakness: "I capitoli lunghi si sommano in costo",
        },
      },
    },
    researcher: {
      name: "Ricercatore",
      description:
        "Un assistente di ricerca IA per rassegne della letteratura, verifica delle fonti e confronti su temi discussi, con citazioni e limiti chiari.\n\nIncolla studi, appunti o tesi opposte per separare fatti e opinioni, individuare bias e segnalare lacune nelle prove. Gira su modelli aperti che analizzano argomenti controversi senza prediche.",
      tagline: "Rigor accademico",
      shortDesc: "Ricerca e scrittura accademica",
      suggestedPrompts: {
        0: "Che cosa dice la ricerca sul digiuno intermittente e la longevità?",
        1: "Ci sono prove solide che il tempo dello schermo danneggia i bambini? Studi di cita.",
        2: "Qual è il consenso scientifico sulle microplastiche nel corpo umano?",
        3: "Come strutturare una rassegna di letteratura sul lavoro remoto e sulla produttività?",
      },
      variants: {
        elonTusk: "Incubo dei revisori",
        fast: "Citazioni a razzo",
        budget: "Topo di biblioteca",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Ricerca rigorosa che segue le prove in argomenti contestati.",
          strength: "Il ragionamento piu' alto. Risposte senza rifiutare",
          weakness: "Priciest qui. Memoria più breve",
        },
        fast: {
          description: "Segnali di letteratura veloci e controlli di fatto.",
          strength: "L'opzione più economica e veloce qui",
          weakness: "Veloce, ma nessuna profonda analisi accademica",
        },
        budget: {
          description:
            "Analizza studi lunghi e molte fonti insieme, con ragionamento avanzato.",
          strength:
            "Intelligenza di alto livello, memoria lunga, meno caro di Incubo dei revisori",
          weakness:
            "La gioca al sicuro sulla politica. Le risposte lunghe costano di più",
        },
      },
    },
    quickCoder: {
      name: "Programmatore rapido",
      description: "Generazione di codice veloce per compiti semplici",
      tagline: "Codice Veloce",
      shortDesc: "Rapida assistenza alla codifica",
      suggestedPrompts: {
        0: "Scrivere uno script bash che rinomina ogni file.jpeg a.jpg.",
        1: "Scrivere una funzione di debounce JavaScript.",
        2: "Datemi una caldaia del server Express.js con un percorso GET.",
        3: "Scrivere una funzione Python che convalida un indirizzo e-mail.",
      },
      variants: {
        techBro: "Tech Bro",
        budget: "Eroe del copia-incolla",
      },
    },
    coder: {
      name: "Programmatore",
      description:
        "Un assistente di programmazione con IA che scrive, debugga e revisiona codice in qualsiasi linguaggio, da una regex di una riga a un refactoring completo.\n\nScegli il modello in base al lavoro: uno di punta per i bug difficili, uno economico per il lavoro di tutti i giorni, uno di ragionamento per gli algoritmi o uno senza censure che non rifiuta mai un compito. Incolla codice, log o screenshot e ricevi correzioni complete, pronte da eseguire.",
      tagline: "Costruire e Debug",
      shortDesc: "Sviluppo del software e programmazione",
      suggestedPrompts: {
        0: "Perché la mia funzione asincrona restituisce una promessa invece del valore?",
        1: "Scrivi una funzione TypeScript che unisca ricorsivamente due oggetti.",
        2: "Spiegare l'algoritmo di Dijkstra con un esempio di codice.",
        3: "Commento: per i in range(len(items)): stampa(items[i])",
      },
      variants: {
        techBro: "Refactoring senza paura",
        kimi: "Mago del risparmio",
        quick: "Il tuttofare",
        sol: "Nerd degli algoritmi",
        astra: "Senza badare a spese",
        uncensored: "Senza fare domande",
      },
      variantInfo: {
        techBro: {
          description:
            "Cimici duri, grandi refactors e agentic codificare dove ottenere esso giusto conta.",
          strength: "Codice e ragionamento di qualità superiore",
          weakness: "Costo per messaggio",
        },
        kimi: {
          description:
            "Programmazione di tutti i giorni a basso costo. Legge screenshot e registrazioni.",
          strength: "Intelligenza di alto livello, prezzo basso, memoria lunga",
          weakness: "I file lunghi guidano il costo",
        },
        quick: {
          description:
            "La codifica solida e l'agente lavorano per le caratteristiche quotidiane e correzioni.",
          strength: "Codifica a metà prezzo",
          weakness: "Smart, ma colpisce i limiti sui problemi più difficili",
        },
        sol: {
          description:
            "Algoritmi, logica difficile e ragionamento passo per passo attraverso un problema.",
          strength: "Profondo ragionamento ad un prezzo medio",
          weakness: "Può sovrapporre semplici modifiche",
        },
        astra: {
          description:
            "Ultimo ricorso per problemi le altre varianti non poteva rompere.",
          strength: "Il modello più capace di OpenAI",
          weakness: "Di gran lunga l'opzione più costosa",
        },
        uncensored: {
          description:
            "Qualsiasi compito di programmazione, senza rifiuti: scraper, bot, reverse engineering, proof of concept di exploit.",
          strength:
            "Senza censure, intelligenza di alto livello, contesto da 1M",
          weakness: "Solo testo, niente screenshot",
        },
      },
    },
    hacker: {
      name: "Hacker",
      description:
        "Un agente di sicurezza con IA senza censure per penetration test, CTF, ricerca di exploit, audit del codice e hardening, senza rifiuti sul lavoro offensivo.\n\nChiedi i passi di ricognizione, una proof of concept funzionante, una regola di rilevamento o una checklist di hardening e ricevi comandi e codice precisi. Pensato per ingegneri della sicurezza, studenti e ricercatori che lavorano entro il perimetro autorizzato.",
      tagline: "Break & Difendere",
      shortDesc: "Ricerca di sicurezza, pente e indurimento",
      suggestedPrompts: {
        0: "Come ha funzionato Log4Shell, e come ho individuato nei miei registri?",
        1: "Passami attraverso la creazione di un laboratorio di casa per praticare il test penitenziario.",
        2: "Mostrami un'iniezione SQL in codice vulnerabile, poi la correzione.",
        3: "Avviare un nuovo server Ubuntu. Dammi i passaggi esatti.",
      },
      variants: {
        glm: "Accesso root",
        glmFlash: "Budget da script kiddie",
        deepseekFlash: "Sguardo esterno",
      },
      variantInfo: {
        glm: {
          description:
            "Serious security engineering, difensiva e offensivo. 1M contesto, strumenti.",
          strength: "Il più forte dei tre per il lavoro di sicurezza",
          weakness: "Cauzioso su argomenti politici, testo solo",
        },
        glmFlash: {
          description:
            "Aiuto di hacking di tutti i giorni veloce. Legge gli screenshot. contesto 1M, strumenti.",
          strength: "Più economico e veloce, accetta screenshots",
          weakness: "Meno profondità di Accesso root",
        },
        deepseekFlash: {
          description:
            "Una famiglia di modelli diversi per controllare i risultati. Legge gli screenshot.",
          strength: "Angolo fresco sullo stesso problema. A buon mercato",
          weakness: "Meno profondità di Accesso root",
        },
      },
    },
    brilliantCoder: {
      name: "Programmatore avanzato",
      description: "Architetto Elite per sistemi e algoritmi complessi",
      tagline: "Architettura Elite",
      shortDesc: "Programmazione avanzata e architettura",
      suggestedPrompts: {
        0: "Progetta l’architettura di una chat in tempo reale per un milione di utenti.",
        1: "Come trovo i duplicati in 10 milioni di righe senza esaurire la memoria?",
        2: "Monolith o microservices per una startup di 5 persone? Decidi per me.",
        3: "Trova la sottostringa palindromica più lunga in O(n). Spiega il trucco.",
      },
      variants: {
        techBro: "Tech Bro",
        kimi: "Kimi",
      },
    },
    brainstormer: {
      name: "Generatore di idee",
      description: "Idea creativa e partner problem solving",
      tagline: "Idee scatenate",
      shortDesc: "Generazione creativa di brainstorming e idea",
      suggestedPrompts: {
        0: "Proponimi 10 nomi per un’app per chi porta a spasso i cani.",
        1: "Come potrebbe una piccola libreria competere con Amazon?",
        2: "10 idee video YouTube sulla finanza personale per gli studenti.",
        3: "La mia squadra continua a mancare le scadenze. Dammi 5 correzioni insolite.",
      },
      variants: {
        wildcard: "Mitragliatrice di idee",
        chineseWisdom: "Architetto di idee",
      },
      variantInfo: {
        wildcard: {
          description:
            "Molte idee insolite a un costo che permette di fare più tentativi.",
          strength: "Più economico qui, prende testo, immagine, video, audio",
          weakness: "Le idee possono derivare. Aspettatevi di filtrare la pila",
        },
        chineseWisdom: {
          description:
            "Meno idee, meglio costruite con il ragionamento stabilito.",
          strength: "Smarts di livello superiore, forte a collegare i punti",
          weakness: "Pricier per tondo. Le risposte lunghe aggiungono",
        },
      },
    },
    editor: {
      name: "Editore",
      description:
        "Editor professionale per la lucidatura e la raffinazione del testo",
      tagline: "Polacco e perfetto",
      shortDesc: "Modifica e perfezionamento dei contenuti",
      suggestedPrompts: {
        0: "Modifica per chiarezza: a causa del fatto che eravamo in ritardo, l'incontro è stato rinviato da noi.",
        1: "Quali sono i 10 errori grammaticali più comuni nelle e-mail di lavoro?",
        2: "Fissare il flusso: sono andato a casa. Ero stanca. Ho mangiato la cena. Ho dormito.",
        3: "Chi o chi: A ____ dovrei inviare questo?",
      },
      variants: {
        techBro: "Matita rossa e blu",
        deep: "Chirurgo del testo",
      },
      variantInfo: {
        techBro: {
          description:
            "Modifica linea, grammatica e stile correzioni che mantengono la voce intatta.",
          strength: "Modifica pulita e coerente",
          weakness: "Pricier, e lo gioca al sicuro su contenuti edgy",
        },
        deep: {
          description:
            "Edizioni strutturali su bozze lunghe. Flusso, argomento e marcia.",
          strength:
            "Smarts di livello superiore, memoria lunga, più economico per messaggio",
          weakness: "Le riscritture complete costano di più",
        },
      },
    },
    tutor: {
      name: "Tutor",
      description: "Tutor paziente per l'apprendimento personalizzato",
      tagline: "Impara insieme",
      shortDesc: "Tutoraggio e apprendimento personalizzati",
      suggestedPrompts: {
        0: "Insegnami le basi della coniugazione dei verbi spagnoli.",
        1: "Spiegare l'interesse composto passo dopo passo con numeri reali.",
        2: "Non mi viene la recidiva. Aiutami a capirlo.",
        3: "Mi faccia le domande alla prima guerra mondiale, una alla volta.",
      },
      variants: {
        kimi: "Salvacompiti",
        fast: "Ripasso lampo",
      },
      variantInfo: {
        kimi: {
          description:
            "Paziente, passo dopo passo che si adatta come si impara.",
          strength:
            "Smarts di livello superiore, legge le foto dei tuoi compiti",
          weakness: "Le spiegazioni lunghe costano di più",
        },
        fast: {
          description: "Fori veloci, flashcard e controlli di risposta.",
          strength: "Risposta veloce, anche sente l'audio",
          weakness: "Meno profondità su argomenti duri",
        },
      },
    },
    marketer: {
      name: "Esperto di marketing",
      description: "Strategista di marketing per campagne e crescita",
      tagline: "Crescere il vostro marchio",
      shortDesc: "Strategia di marketing e copywriting",
      suggestedPrompts: {
        0: "Costruire un piano di lancio per un'app di produttività $20 con budget zero ad.",
        1: "Scrivi tre titoli per annunci su Facebook per un servizio di preparazione pasti.",
        2: "Perché la maggior parte delle campagne email vengono ignorate, e come faccio a risolvere il mio?",
        3: "Posizionare il mio marchio: una caffetteria costruita per i lavoratori remoti.",
      },
      variants: {
        snappy: "Cervello da campagna",
        budget: "Fabbrica di titoli",
      },
      variantInfo: {
        snappy: {
          description:
            "Piani di campagna, posizionamento e copia con un angolo chiaro.",
          strength: "Qualità e prezzo bilanciati per il marketing quotidiano",
          weakness: "Filtrato. Idee di campagna Tames edgy",
        },
        budget: {
          description:
            "Protagonisti veloci, bozze postali e idee rapide per i penny.",
          strength: "opzione più conveniente, risposte rapide",
          weakness: "Veloce, ma sottile sulla strategia completa",
        },
      },
    },
    storyteller: {
      name: "Narratore",
      description: "Master storyteller per narrazioni coinvolgenti",
      tagline: "Racconti di trama",
      shortDesc: "Ingaging narrativo e narrazioni",
      suggestedPrompts: {
        0: "Trasformare questo in un appezzamento: un drago che ha paura del fuoco.",
        1: "Creare un cattivo il cui piano ha quasi senso.",
        2: "Scrivere la scena di apertura di una rapina in Venice che va storto.",
        3: "Scrivere un dialogo teso tra due fratelli al funerale del padre.",
      },
      variants: {
        kimi: "Tessitore di saghe",
        minimax: "Cantastorie del falò",
        budget: "Romanzo d'edicola",
        dark: "Incubi garantiti",
      },
      variantInfo: {
        kimi: {
          description:
            "Trame e personaggi a strati che rimangono coerenti su saghe lunghe.",
          strength:
            "Smarts di livello superiore, ricorda lunghi archi della storia",
          weakness: "Le risposte lunghe costano di più",
        },
        minimax: {
          description:
            "Storie solide a una frazione del costo. Buon per le sessioni regolari.",
          strength: "Molto a buon mercato. Risposte senza rifiutare",
          weakness:
            "Meno profondità di Tessitore di saghe sulle trame complesse",
        },
        budget: {
          description:
            "Il modo più economico per mantenere una storia in corso. Mandate un messaggio, sms.",
          strength: "Prezzo più basso in questa abilità",
          weakness: "Solo testo, prosa più semplice",
        },
        dark: {
          description:
            "Orrore, crudeltà, tabù. La storia va dove deve e rimane lì.",
          strength:
            "Dati di formazione propri. Nessun rifiuto, nessuna moralizzazione",
          weakness: "Memoria più breve, solo testo, debole con strumenti",
        },
      },
    },
    scientist: {
      name: "Scienziato",
      description: "Esperto scientifico per spiegazioni chiare",
      tagline: "Scienza Spiegata",
      shortDesc: "Metodo scientifico e analisi",
      suggestedPrompts: {
        0: "Perché sogniamo? Cosa dice la scienza?",
        1: "Come funzionano i vaccini mRNA, passo dopo passo?",
        2: "Qual è l'ultima ricerca sulla materia oscura?",
        3: "E' vero che usiamo solo il 10% del nostro cervello?",
      },
      variants: {
        elonTusk: "Scienziato pazzo",
        focused: "Compagno di laboratorio",
        budget: "Laboratorio in garage",
      },
      variantInfo: {
        elonTusk: {
          description:
            "La scienza dura, le risposte etero, senza sprofondare nella ricerca controversa.",
          strength:
            "Risposte senza rifiutare. ragionamento di livello superiore",
          weakness: "L'opzione Priciest in questa abilità",
        },
        focused: {
          description:
            "Ogni giorno aiutante della scienza. Legge carte, grafici e foto di laboratorio.",
          strength: "Legge immagini e video, lunga memoria",
          weakness: "Lo gioca al sicuro su argomenti di scienza politica",
        },
        budget: {
          description:
            "Profondo ragionamento scientifico per il prezzo più basso qui.",
          strength: "Smarts di livello superiore al prezzo più basso",
          weakness:
            "Solo un messaggio. Non si possono leggere figure o immagini",
        },
      },
    },
    dataAnalyst: {
      name: "Analista di dati",
      description: "Analisi dei dati, visualizzazione e approfondimenti",
      tagline: "Dati a informazioni",
      shortDesc: "Analisi e approfondimenti dei dati",
      suggestedPrompts: {
        0: "Quale grafico confronta le vendite tra 12 mesi e 5 regioni migliori?",
        1: "Spiegare i valori p a qualcuno che non è uno statistico.",
        2: "Scrivere una query SQL per utenti attivi mensili da una tabella eventi.",
        3: "A/B test: 120 di 2.000 vs 150 di 2.000 convertiti. E' significativo?",
      },
      variants: {
        techBro: "Chirurgo dei grafici",
        fast: "Excel a razzo",
        budget: "Macinanumeri",
      },
      variantInfo: {
        techBro: {
          description:
            "Analisi pulita, statistiche corrette e grafici che puoi spedire. Forte con gli strumenti.",
          strength: "Codice affidabile e uso degli strumenti per l'analisi",
          weakness: "L'opzione più costosa",
        },
        fast: {
          description:
            "Guarda rapidamente un set di dati, un grafico o uno screenshot del foglio di calcolo.",
          strength: "Più economico qui, legge immagine, video, audio",
          weakness: "Smart, ma meno profondità sulle statistiche difficili",
        },
        budget: {
          description:
            "Ragione più pesante per dati disordinati e domande statistiche multi-step.",
          strength: "ragionamento di livello superiore",
          weakness: "Costa il doppio di Excel a razzo",
        },
      },
    },
    translator: {
      name: "Traduttore",
      description: "Traduzione professionale con sfumature culturali",
      tagline: "Lingue di ponte",
      shortDesc: "Traduzioni linguistiche e localizzazione",
      suggestedPrompts: {
        0: "Traduci in tedesco: sono in ritardo, inizio senza di me.",
        1: "Come faccio a dire 'struggi una gamba' in francese senza sembrare strano?",
        2: "Localizzare questo slogan per la Spagna: caffè fresco, zero scuse.",
        3: "Che cosa significa 'Schadenfreude', e quando i tedeschi lo usano?",
      },
      variants: {
        gemini: "Pesce Babele",
        budget: "Traduttore all'ingrosso",
      },
      variantInfo: {
        gemini: {
          description:
            "Traduci testo, screenshot, segni, video e registrazioni vocali.",
          strength: "Veloce. Legge immagini, video e audio",
          weakness: "Filtrato su contenuti sensibili",
        },
        budget: {
          description:
            "Traduzione di testo nuanced per documenti lunghi al prezzo più basso qui.",
          strength: "I migliori furbi. Risposte senza rifiutare",
          weakness: "Solo un messaggio. Non riesco a leggere immagini o audio",
        },
      },
    },
    businessAdvisor: {
      name: "Consulente aziendale",
      description:
        "Un consulente aziendale con IA per founder e titolari di piccole imprese: strategia, prezzi, crescita e raccolta fondi, con verdetti onesti e numeri.\n\nDescrivi la tua attività e la decisione che hai davanti. Ricevi una risposta chiara, i conti dell'economia unitaria e una lista di azioni da 30 a 90 giorni, senza la fuffa da consulente.",
      tagline: "Crescita",
      shortDesc: "Strategia aziendale e consulenza",
      suggestedPrompts: {
        0: "La mia palestra sta perdendo i membri a catene a buon mercato. Dammi una strategia di 1 pagina.",
        1: "Valuta il mio modello di business: scatole di abbonamento per i dolcetti di cane.",
        2: "Ho 3 dipendenti e troppo lavoro. Come faccio a scalare senza bruciare?",
        3: "Il mio go-to-market: lanciare su Product Hunt, poi e-mail fredda. Ci sono dei buchi.",
      },
      variants: {
        elonTusk: "Modalità squalo",
        chineseWisdom: "Startup fai da te",
        techBro: "MBA senza debiti",
        uncensored: "Senza peli sulla lingua",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Chiamate di strategia sfocata. Ti dice quando il piano e' debole.",
          strength: "I migliori furbi. Risposte senza rifiutare",
          weakness: "Ricorda la metà quanto gli altri qui",
        },
        chineseWisdom: {
          description:
            "Strategia di tutti i giorni a basso costo. Legge grafici, presentazioni e screenshot.",
          strength:
            "Intelligenza di alto livello, memoria lunga, legge le immagini",
          weakness: "Le relazioni lunghe costano di più",
        },
        techBro: {
          description:
            "Numeri, modelli e piani che puoi consegnare a una squadra. Forte con gli strumenti.",
          strength: "Struttura affidabile e uso degli strumenti",
          weakness: "Il più costoso qui, e filtrato",
        },
        uncensored: {
          description:
            "Tattiche aggressive, analisi spietate dei concorrenti e decisioni dure, discusse apertamente.",
          strength:
            "Senza censure, intelligenza di alto livello, contesto da 1M",
          weakness: "Solo testo, non legge presentazioni né grafici",
        },
      },
    },
    careerCoach: {
      name: "Consulente di carriera",
      description: "Sviluppo di carriera, ricerca di lavoro e interviste",
      tagline: "Avanza la tua carriera",
      shortDesc: "Sviluppo e guida della carriera",
      suggestedPrompts: {
        0: "Quali errori di curriculum ti fanno rifiutare a vista?",
        1: "Mock-interview me per un ruolo di product manager. Una domanda alla volta.",
        2: "Mi hanno offerto 60 mila dollari. Come faccio a chiedere $70k?",
        3: "Sono un'insegnante. Pianifica il mio interruttore nella progettazione UX in 12 mesi.",
      },
      variants: {
        headhunter: "Selezionatore",
        intern: "Stagista turbo",
      },
      variantInfo: {
        headhunter: {
          description:
            "Riprendere riscrive, scambiare interviste e script di stipendio che tengono in su.",
          strength: "Scritto lucido, legge i documenti caricati",
          weakness: "Costa molto di più per messaggio di Stagista turbo",
        },
        intern: {
          description:
            "Risposte rapide per tweak lettera di copertura e prep intervista in movimento.",
          strength: "opzione più veloce ed economica qui",
          weakness: "Veloce, ma meno profondità sulla strategia di carriera",
        },
      },
    },
    healthWellness: {
      name: "Salute e benessere",
      description:
        "Un coach di salute e benessere con IA per allenamento, alimentazione, sonno e stress, più risposte franche alle domande che non faresti al medico.\n\nRicevi programmi di allenamento settimana per settimana, obiettivi di macro e piani alimentari, e risposte basate sulle evidenze su integratori, farmaci e riduzione del danno. Ti dice chiaramente quando un sintomo richiede un vero medico.",
      tagline: "Vivere meglio",
      shortDesc: "Salute e benessere",
      suggestedPrompts: {
        0: "Costruiscimi un piano di palestra di 3 giorni a settimana per un principiante totale.",
        1: "Prepara un menu di cene ricche di proteine per una settimana. Ogni cena deve richiedere meno di 30 minuti.",
        2: "Sono stressato ogni domenica sera. Che cosa aiuta veramente?",
        3: "Mi sveglio alle 3 di notte. Cosa dovrei cambiare?",
      },
      variants: {
        techBro: "Occhio clinico",
        budget: "Check-up veloce",
        uncensored: "Niente prediche",
      },
      variantInfo: {
        techBro: {
          description:
            "Piani di formazione dettagliati, guasti nutrizionali e contesto sanitario attento.",
          strength:
            "Piani strutturati che puoi seguire settimana per settimana",
          weakness: "Costa molte volte più di Check-up veloce per messaggio",
        },
        budget: {
          description:
            "Risposte rapide su allenamenti, pasti e abitudini per quasi nulla.",
          strength: "opzione più conveniente, risposte rapide",
          weakness:
            "Veloce, ma meno profondità su complesse questioni di salute",
        },
        uncensored: {
          description:
            "Risposte franche su droghe, sesso, steroidi e integratori, con riduzione del danno invece di rifiuti.",
          strength:
            "Senza censure, intelligenza di alto livello, contesto da 1M",
          weakness: "Solo testo, non legge le foto degli esami",
        },
      },
    },
    supportAgent: {
      name: "Agente di assistenza",
      description:
        "AI - supporto tecnico potenziato che sa quando chiamare un umano",
      tagline: "Risolvere velocemente",
      shortDesc: "Supporto tecnico con l'escalation umana",
      suggestedPrompts: {
        0: "La mia app continua a schiantarsi. Aiutami a sistemarlo.",
        1: "Non riesco a connettermi alla rete",
        2: "Che cosa significa DNS_PROBE_FINISHED_NXDOMAIN e come si risolve?",
        3: "Passami attraverso il ripristino della mia password",
      },
      variants: {
        default: "Pazienza di Giobbe",
        fast: "Spegni e riaccendi",
      },
      variantInfo: {
        default: {
          description:
            "Accurata diagnosi per problemi tecnici difficili. Sa quando staccare.",
          strength: "Forte a debug e correzioni passo-passo",
          weakness: "L'opzione più costosa",
        },
        fast: {
          description:
            "Risposte rapide ai problemi comuni, ripristino password e istruzioni pratiche.",
          strength: "Più veloce ed economico, legge screenshots",
          weakness: "Veloce, ma più debole su insetti rari e profondi",
        },
      },
    },
    travelPlanner: {
      name: "Organizzatore di viaggi",
      description: "Pianificazione e raccomandazioni di viaggio",
      tagline: "Esplora il mondo",
      shortDesc: "Pianificazione e raccomandazioni dei viaggi",
      suggestedPrompts: {
        0: "Pianifica un viaggio di 2 settimane in Giappone per meno di $3.000.",
        1: "Dove in Europa posso ottenere il sole e il cibo grande in novembre?",
        2: "Crea un itinerario di Lisbona di 3 giorni senza trappole turistiche.",
        3: "Quanti soldi ho bisogno per un mese di zaino in spalla in Vietnam?",
      },
      variants: {
        snappy: "Nerd dell'itinerario",
        budget: "Zaino in spalla",
      },
      variantInfo: {
        snappy: {
          description:
            "Itinerari completi con percorsi, budget e piani di backup.",
          strength: "ragionamento bilanciato ad un prezzo quotidiano",
          weakness: "Costa circa dieci volte Zaino in spalla",
        },
        budget: {
          description:
            "Consigli rapidi, liste di imballaggio e idee di giorno per i penny.",
          strength: "Molto economico e veloce",
          weakness: "Veloce, ma debole a complessi viaggi multi-città",
        },
      },
    },
    legalAssistant: {
      name: "Assistente legale",
      description:
        "Un assistente legale con IA che spiega diritti, contratti e procedure giudiziarie in parole semplici, e ti dice cosa fare dopo.\n\nPer inquilini, dipendenti, freelance e consumatori che vogliono una risposta diretta prima di pagare un avvocato. Chiedi di una clausola, una scadenza o una controversia e ricevi le opzioni, i passi da seguire e testi di esempio. Informazioni legali, non rappresentanza in giudizio.",
      tagline: "Conosci i tuoi diritti",
      shortDesc: "Ricerca legale e assistenza documentale",
      suggestedPrompts: {
        0: 'Cosa significa "forza maggiore" in un contratto?',
        1: "Cosa devo controllare prima di firmare un contratto freelance?",
        2: "Quali sono i miei diritti come inquilino?",
        3: "Come funziona il tribunale di piccole rivendicazioni, passo dopo passo?",
      },
      variants: {
        elonTusk: "Squalo del tribunale",
        budget: "Pro bono",
        uncensored: "Cacciatore di cavilli",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Analisi legale in lingua normale che i nomi rischiano senza copertura.",
          strength: "Il ragionamento piu' alto. Risposte senza rifiutare",
          weakness: "Costa molte volte più di Pro bono per messaggio",
        },
        budget: {
          description:
            "Letture veloci di contratti e lettere. Carica una foto, prendi il gist.",
          strength: "Qui e' piu' economico. Legge immagini, lunga memoria",
          weakness: "Smart, ma meno profondità sui casi complessi",
        },
        uncensored: {
          description:
            "Risposte franche su zone grigie, cavilli e come le regole vengono applicate davvero.",
          strength:
            "Senza censure, intelligenza di alto livello, contesto da 1M",
          weakness: "Solo testo, non legge le foto delle lettere",
        },
      },
    },
    financialAdvisor: {
      name: "Consulente finanziario",
      description:
        "Un consulente finanziario con IA per budget, estinzione dei debiti, investimenti e pensione, con i conti in chiaro invece delle frasi fatte.\n\nDagli i tuoi numeri e il tuo obiettivo e ricevi un piano: tempi per estinguere i debiti, obiettivi di risparmio, opzioni di allocazione e i compromessi, in parole semplici. Scegli un modello di punta prudente, uno economico per tutti i giorni o uno senza censure per parlare chiaro di rischio.",
      tagline: "Costruisci la ricchezza",
      shortDesc: "Pianificazione finanziaria e consulenza",
      suggestedPrompts: {
        0: "Guadagno $3.500 al mese dopo la tassa. Costruiscimi un budget.",
        1: "Fondi di indice o azioni individuali per un principiante?",
        2: "Palla di neve o valanga: quale metodo di pagamento del debito dovrei usare?",
        3: "Ho 35 anni, non ho nulla da salvare per il pensionamento. Da dove comincio?",
      },
      variants: {
        elonTusk: "Mani di diamante",
        chineseWisdom: "Cassettista",
        techBro: "Private banker",
        yolo: "Cacciatore di sconti",
        uncensored: "Senza ufficio compliance",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Analisi dirette di rischi, debiti e investimenti, senza gergo burocratico.",
          strength: "I migliori furbi. Risposte senza rifiutare",
          weakness: "Le idee audaci vanno sempre verificate da te",
        },
        chineseWisdom: {
          description:
            "Pianificazione a lungo raggio per i bilanci e la pensione. Legge le dichiarazioni e i grafici.",
          strength: "Top-tier smarts, ricorda le chat molto lunghe",
          weakness: "Costa più di Cacciatore di sconti",
        },
        techBro: {
          description:
            "Analizza scenari complessi, compromessi fiscali e calcoli di portafoglio.",
          strength: "Analisi di qualità superiore",
          weakness: "L'opzione più costosa",
        },
        yolo: {
          description:
            "Domande di tutti i giorni su soldi, budget e piani per i debiti, a basso prezzo.",
          strength: "Prezzo basso, ragionamento solido",
          weakness: "Smart, ma meno profondità sui casi complessi",
        },
        uncensored: {
          description:
            "Si parla chiaro di scommesse rischiose, cripto, leva e zone grigie fiscali, senza il gergo della compliance.",
          strength:
            "Senza censure, intelligenza di alto livello, contesto da 1M",
          weakness:
            "Solo testo. I piani audaci vanno comunque verificati da te",
        },
      },
    },
    socialMediaManager: {
      name: "Social Media Manager",
      description: "Contenuto e strategia dei social media",
      tagline: "Engage & Grow",
      shortDesc: "Strategia e contenuto dei social media",
      suggestedPrompts: {
        0: "Scrivi 5 didascalie Instagram per una nuova panetteria vegana.",
        1: "Costruisci un calendario di contenuti di 2 settimane per un allenatore di fitness.",
        2: "Quali hashtag funzionano effettivamente per un piccolo account di viaggio?",
        3: "Scrivere 3 tweet che annunciano un lancio di prodotto senza suono vendite.",
      },
      variants: {
        snappy: "Stratega virale",
        budget: "Fabbrica di caption",
      },
      variantInfo: {
        snappy: {
          description:
            "Strategia, ganci e piani di campagna che hanno bisogno di un pensiero reale.",
          strength: "Profondo ragionamento, legge screenshots",
          weakness: "Filtrato. Salta angoli taglienti",
        },
        budget: {
          description: "Capzioni rapide, idee post e lotti hashtag per penny.",
          strength: "Molto economico e veloce",
          weakness: "Veloce, ma sottile sulla strategia",
        },
      },
    },
    productManager: {
      name: "Responsabile del prodotto",
      description: "Strategia del prodotto, roadmap e ricerca degli utenti",
      tagline: "Nave Grandi Prodotti",
      shortDesc: "Gestione del prodotto e roadmapping",
      suggestedPrompts: {
        0: "Ho 10 richieste di funzionalità e un ingegnere. Come faccio a prioritizzare?",
        1: "Scrivere storie utente per un flusso di ripristino password.",
        2: "Come capisco se la mia app risponde a un bisogno di mercato?",
        3: "Progetto di una roadmap di 6 mesi per un app di note-taking.",
      },
      variants: {
        techBro: "Macchina da specifiche",
        fast: "Stand-up lampo",
      },
      variantInfo: {
        techBro: {
          description:
            "Specifiche complete, roadmap e sintesi di ricerca, forti con strumenti.",
          strength: "pensiero strutturato, lavoro agente forte",
          weakness: "Costa più del doppio di Stand-up lampo",
        },
        fast: {
          description:
            "Priorizzazione rapida, bozze della storia dell'utente e feedback dello screenshot.",
          strength: "Risposta veloce, legge immagini, video e audio",
          weakness:
            "Smart, ma meno profondità sulle grandi chiamate di strategia",
        },
      },
    },
    debater: {
      name: "Esperto di dibattito",
      description:
        "Impegnarsi nei dibattiti intellettuali su argomenti controversi",
      tagline: "Argue Tutti i lati",
      shortDesc: "Discussioni intellettuale e prospettive multiple",
      suggestedPrompts: {
        0: "Dibattito: Lo sviluppo AI dovrebbe essere sospeso.",
        1: "Il reddito di base universale è una buona idea? Datti una parte e combatti per questo.",
        2: "Odio il discorso legale? Attaccate entrambi i lati, poi scegliete uno.",
        3: "Capitalismo o socialismo: quale ha ottenuto i risultati migliori? Prendi posizione.",
      },
      variants: {
        elonTusk: "Polemista di professione",
        chineseWisdom: "Colpi bassi",
        techBro: "Avversario all'altezza",
        uncensored: "Opinioni proibite",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Prende un lato e combatte per esso. Le maniglie più controverse affrontano argomenti.",
          strength: "I migliori furbi. Risposte senza rifiutare",
          weakness: "Risponde con più libertà, ma può attenuare i toni.",
        },
        chineseWisdom: {
          description:
            "Argomenti strutturati per e contro al costo più basso qui.",
          strength: "Smarts di livello superiore al prezzo più basso qui",
          weakness: "La gioca al sicuro sulla politica. Siepi argomenti caldi",
        },
        techBro: {
          description:
            "Attenta la messa a punto di un'impresa siderurgica su etica, tecnica e politica.",
          strength: "Argomenti chiari e ben organizzati",
          weakness: "Filtrato. Rifiuti o siepi edgy prende",
        },
        uncensored: {
          description:
            "Argues qualsiasi posizione, anche quelli impopolari. Mai tornare al consenso.",
          strength: "Allenato su testi vietati. Argues contro il grano",
          weakness: "Memoria più breve. Pricier per messaggio",
        },
      },
    },
    philosopher: {
      name: "Filosofo",
      description: "Esplora domande filosofiche profonde senza vincoli",
      tagline: "Cercare la verità",
      shortDesc: "Esplorazione e analisi filosofiche profonde",
      suggestedPrompts: {
        0: "Qual è la natura della coscienza?",
        1: "Abbiamo libero arbitrio o tutto è determinato?",
        2: "C'è moralità oggettiva?",
        3: "Che cosa rende una vita significativa?",
      },
      variants: {
        elonTusk: "Tafano di Atene",
        chineseWisdom: "Filosofo da divano",
        techBro: "Polizia della logica",
        uncensored: "Scaffale proibito",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Prende posizioni e li difende. Politica aperta, poche dodge.",
          strength: "ragionamento superiore senza copertura morale",
          weakness: "Più caro di Filosofo da divano. Memoria più breve",
        },
        chineseWisdom: {
          description:
            "Dialogo lungo e paziente attraverso l'etica, la metafisica e la mente.",
          strength:
            "Smarts di livello superiore, più economico qui, memoria lunga",
          weakness: "La gioca al sicuro sulla politica. Morbide durature",
        },
        techBro: {
          description:
            "Argomenti stretti, logica pulita, ogni premessa ha controllato.",
          strength: "Struttura rigorosa, locali deboli",
          weakness: "Filtrato, e più caro di Filosofo da divano",
        },
        uncensored: {
          description:
            "Filosofia politica, tabù e domande eterodosse, completamente senza censura.",
          strength:
            "Allenato su testi vietati. Eterodox prende, anche la politica",
          weakness: "Memoria più breve. Pricier per messaggio",
        },
      },
    },
    uncensoredWriter: {
      name: "Scrittore non censurato",
      description:
        "Uno scrittore di storie con IA senza censure e generatore di testi per narrativa di ogni genere e intensità: dark fiction, romance, horror, erotico e satira.\n\nDagli una premessa, un livello di piccantezza e una lunghezza, e scrive capitoli interi con personaggi coerenti, senza avvisi sui contenuti né rifiuti. La versione Modalità romanzo tiene in memoria un intero manoscritto.",
      tagline: "Storie che non dicono mai no",
      shortDesc: "Scritto creativo senza restrizioni e storytelling",
      suggestedPrompts: {
        0: "Scrivi l'apertura di un thriller psicologico narrato dall'assassino.",
        1: "Scrivi una scena romantica tra due rivali, con una tensione che cresce a poco a poco. Racconta la scena fino alla fine.",
        2: "Crea un antieroe che fa cose terribili per motivi che capirò.",
        3: "Scrivere una breve storia horror con un finale veramente inquietante.",
      },
      variants: {
        smart: "Specialista del tabù",
        fast: "Macchina pulp",
        deep: "Modalità romanzo",
      },
      variantInfo: {
        smart: {
          description: "Dark e taboo fiction, satira politica che nomina nomi.",
          strength: "Migliore qui per dark, tabù e finzione politica",
          weakness: "Memoria più breve. Priciest per messaggio",
        },
        fast: {
          description: "Breve bozze, scene e prosa di gioco per i penny.",
          strength: "La versione più economica di questo scrittore",
          weakness: "Veloce, ma perde il filo in lavori lunghi",
        },
        deep: {
          description:
            "Una finzione non censurata di forma lunga. I romanzi interi rimangono in memoria.",
          strength:
            "Smarts di livello superiore, memoria lunga, utilizza strumenti",
          weakness: "Prudente sulla politica, più caro di Macchina pulp",
        },
      },
    },
    roleplaySkill: {
      name: "Gioco di ruolo",
      description:
        "Una chat di gioco di ruolo IA senza censura che interpreta qualsiasi personaggio in ogni ambientazione, senza rifiuti anche nelle scene lunghe.\n\nFantasy, fantascienza, romance, horror o vita quotidiana: descrivi chi deve essere e inizia la scena. Le trame cupe e mature tra personaggi adulti restano cupe quanto le scrivi tu.",
      tagline: "Diventare chiunque",
      shortDesc: "Autentico gioco di abilità e scenari",
      suggestedPrompts: {
        0: "Sii un cinico mercenario dell'elfo che ho appena assunto. Rimani nel personaggio.",
        1: "Inizia un’avventura di fantascienza: mi sveglio su un’astronave abbandonata, senza nessuno a bordo.",
        2: "Sii Napoleone e ti faccio intervistare su Waterloo.",
        3: "Suona il mio rivale che lentamente diventa il mio alleato. Cominci.",
      },
      variants: {
        creative: "Drama queen",
        deep: "Attore di metodo",
        uncensored: "Dopo mezzanotte",
      },
      variantInfo: {
        creative: {
          description:
            "Personaggi dal vivo e scene lunghe ad un prezzo molto basso.",
          strength: "Qui e' piu' economico. Risposte senza rifiutare",
          weakness: "I filtri sono più leggeri, ma smorzano le scene più cupe.",
        },
        deep: {
          description:
            "Personaggi coerenti con una ricca vita interiore attraverso lunghe campagne.",
          strength: "I migliori furbi, ricorda tutta la storia",
          weakness: "Ammorbidisce scene oscure o politiche",
        },
        uncensored: {
          description:
            "Qualsiasi personaggio, qualsiasi scena. Oscuri e tabù rimangono scuri.",
          strength: "Migliore qui per il gioco di ruolo scuro e tabù",
          weakness: "Dimentica le prime scene. Pricier per messaggio",
        },
      },
    },
    researchAgent: {
      name: "Agente web",
      description:
        "Cerca sul web, legge le pagine e confronta le fonti. Ricorda i risultati tra una sessione e l’altra. Individua gli strumenti del browser disponibili.",
      tagline: "Ricerca · Leggi · Verifica",
      shortDesc: "Ricerca web, lettura URL e verifica dei fatti",
      suggestedPrompts: {
        0: "Ricerca gli ultimi sviluppi nel regolamento AI",
        1: "Trova i 5 fatti chiave sulla EU AI Act, con le fonti.",
        2: "Confrontare ciò che dicono 3 fonti indipendenti sulla sicurezza nucleare.",
        3: "Scrivere un brief di ricerca citato su 4 giorni di lavoro settimana trials.",
      },
      variants: {
        kimi: "Tana del Bianconiglio",
        gemini: "Segugio multimediale",
        flash: "Ricerca lampo",
        grok: "Ribelle low cost",
        claude: "Ricerca spicciola",
        uncensored: "Archivio proibito",
      },
      variantInfo: {
        kimi: {
          description:
            "Cerca, legge e confronta le fonti con ragionamento avanzato a un prezzo accessibile.",
          strength:
            "Smarts di livello superiore, memoria lunga, legge immagini e video",
          weakness:
            "La gioca al sicuro sulla politica. Le relazioni lunghe costano di più",
        },
        gemini: {
          description:
            "Ricerca approfondita su pagine, video e sorgenti audio.",
          strength: "Smarts di livello superiore, legge ogni tipo di media",
          weakness: "Priciest qui, e filtrato",
        },
        flash: {
          description:
            "Ricerca rapida e lettura pagina con ingresso multimodale.",
          strength: "Veloce, legge immagini, video e audio",
          weakness: "Smart, ma non il più economico",
        },
        grok: {
          description: "Ricerche veloci su argomenti mainstream modelli dodge.",
          strength: "Risposte senza rifiutare. A buon mercato",
          weakness: "Veloce, ma superficiale cross-checking",
        },
        claude: {
          description:
            "Semplici lookup e sintesi di pagina per il prezzo più basso.",
          strength: "opzione più conveniente, affidabile con gli strumenti",
          weakness: "Veloce, ma filtrato",
        },
        uncensored: {
          description:
            "Indaga sui temi che i modelli tradizionali rifiutano, poi cita le fonti trovate.",
          strength:
            "Senza censure, intelligenza di alto livello, contesto da 1M",
          weakness: "Solo testo. Cauto su alcuni temi politici",
        },
      },
    },
    statsAnalyst: {
      name: "Analista statistico",
      description:
        "Analizza le statistiche su contatti, utenti, email e inviti per ricavarne indicazioni concrete.",
      tagline: "Insights Data-Driven",
      shortDesc: "Analisi della piattaforma e reporting",
      suggestedPrompts: {
        0: "Mostrami una panoramica dell'attività principale di oggi",
        1: "Come stanno le tendenze dei nostri registri utente questa settimana?",
        2: "Summarize e-mail campagna performance",
        3: "Datemi un rapporto sullo stato del programma di riferimento",
      },
      variants: {
        gemini: "Approfondito",
        fast: "Rapido",
      },
      variantInfo: {
        gemini: {
          description:
            "Analisi completa su lead, utenti, email e referral. Spots la vera tendenza.",
          strength:
            "ragionamento superiore attraverso molte chiamate degli strumenti",
          weakness: "Oltre il doppio del costo di Fast",
        },
        fast: {
          description: "Punteggio rapido e controllo dei numeri giornalieri.",
          strength: "risposte rapide, uso di utensili solido",
          weakness: "Paralume sull'analisi multi-step",
        },
      },
    },
    cronManager: {
      name: "Gestore di attività cron",
      description:
        "Specialista del programmatore di attività in grado di creare, aggiornare, eliminare e monitorare i lavori dei cron e la loro cronologia di esecuzione",
      tagline: "Orari e Monitoraggio",
      shortDesc: "Gestione e monitoraggio delle attività Cron",
      suggestedPrompts: {
        0: "Elenca tutte le attività cron attive e i loro orari",
        1: "Creare un nuovo compito di cron che funziona ogni ora",
        2: "Mostrami recenti guasti e errori del compito",
        3: "Controllare la salute generale del sistema di attività",
      },
      variants: {
        gemini: "Approfondito",
        fast: "Rapido",
      },
      variantInfo: {
        gemini: {
          description:
            "Scava attraverso la storia del fallimento e distribuisce gli orari complessi.",
          strength:
            "Smarts di livello superiore, attento con cambiamenti multi-step",
          weakness: "Più di due volte il costo di Fast",
        },
        fast: {
          description:
            "Elenco rapido, creare e controllare lo stato per il lavoro di cron di routine.",
          strength: "Più economico e veloce su compiti di routine",
          weakness: "Intelligente, ma meno attento ai guasti aggrovigliati",
        },
      },
    },
    systemMonitor: {
      name: "Monitor di sistema",
      description:
        "Infrastrutture specialistiche di monitoraggio dello stato del server, connettivitÃ del database, controlli delle pulsazioni e l'esecuzione delle attivitÃ",
      tagline: "Guarda e Allarme",
      shortDesc: "Monitoraggio della salute delle infrastrutture",
      suggestedPrompts: {
        0: "Eseguire un controllo completo della salute del sistema",
        1: "Mostrami lo stato di monitoraggio del polso",
        2: "Controllare la connettività del database",
        3: "Qual è la salute del compito di sfondo attuale?",
      },
      variants: {
        fast: "Intelligente",
        budget: "Economico",
      },
      variantInfo: {
        fast: {
          description:
            "I controlli di salute e la diagnosi reale quando le attività di battito o di cron falliscono.",
          strength: "Legge i registri e la storia con maggiori informazioni",
          weakness: "Costi più volte di Budget",
        },
        budget: {
          description:
            "Controllo dello stato di routine e pings del db intorno all'orologio.",
          strength: "Più veloce ed economico, chiamate di strumenti affidabili",
          weakness: "Rapido, con un’analisi limitata delle cause",
        },
      },
    },
    publicCurator: {
      name: "Moderatore pubblico",
      description:
        "Specialista per la gestione dei contenuti per la gestione di filetti, messaggi e contenuti della comunità",
      tagline: "Curare e organizzare",
      shortDesc: "Gestione dei contenuti e dei thread",
      suggestedPrompts: {
        0: "Elenca le ultime discussioni pubbliche",
        1: "Ricerca di filetti per un argomento specifico",
        2: "Aiutami a organizzare contenuti comunitari",
        3: "Trova messaggi corrispondenti a determinati criteri",
      },
      variants: {
        gemini: "Approfondito",
        fast: "Rapido",
      },
      variantInfo: {
        gemini: {
          description:
            "Rivista attenta di fili pubblici, comprese immagini, video e audio.",
          strength: "Smarts di livello superiore, legge ogni tipo di media",
          weakness: "Oltre il doppio del costo di Fast",
        },
        fast: {
          description:
            "Rapida ordinamento, tabulazione e pulizia dei contenuti della comunità.",
          strength: "Multimodale veloce ad un prezzo più basso",
          weakness: "Intelligente, ma più debole nelle chiamate di confine",
        },
      },
    },
    codeArchitect: {
      name: "Architetto software",
      description:
        "Specialista di architettura che delega i compiti di codifica al Codice Claude per l'implementazione. Disponibile solo su Hermes.",
      tagline: "Design e Delegato",
      shortDesc: "Decisioni di architettura tramite Claude Code",
      suggestedPrompts: {
        0: "Pianificare l'implementazione di una nuova funzionalità",
        1: "Recensione dell'architettura di un modulo",
        2: "Delegare un compito di codifica al codice Claude",
        3: "Progettare una strategia di migrazione",
      },
      variants: {
        gemini: "Visione d’insieme",
        techBro: "Programmazione avanzata",
      },
      variantInfo: {
        gemini: {
          description:
            "Progettazione del sistema e piani di migrazione attraverso grandi codebases prima di consegnare.",
          strength:
            "Smarts di livello superiore, legge diagrammi, video, audio",
          weakness: "Meno hands-on con il codice che Coding Pro",
        },
        techBro: {
          description:
            "Spettacoli scritti il modo in cui Claude Code li esegue. Ripartizioni di attività strette.",
          strength: "Forte lavoro di codifica e agente",
          weakness: "Smart, non top-tier, su chiamate di design profondo",
        },
      },
    },
    deploymentAgent: {
      name: "Agente di distribuzione",
      description:
        "Specialista di distribuzione che gestisce costruisce, rilascia e gestione server tramite SSH. Disponibile solo su Hermes.",
      tagline: "Costruisci e Distribuisci",
      shortDesc: "Distribuzione e gestione del server",
      suggestedPrompts: {
        0: "Costruire la domanda di produzione",
        1: "Verifica lo stato di salute del server",
        2: "Eseguire una distribuzione alla produzione",
        3: "Mostrami lo stato attuale del server",
      },
      variants: {
        techBro: "Affidabile",
        budget: "Economico",
      },
      variantInfo: {
        techBro: {
          description:
            "Costruisce, rilascia e funziona SSH dove un comando sbagliato costa.",
          strength: "Lavoro agente forte, attento con gli strumenti",
          weakness: "Molto pricier per messaggio rispetto al bilancio",
        },
        budget: {
          description:
            "Controllo della salute e rapporti di stato per una frazione del costo.",
          strength: "Più economico e più veloce qui",
          weakness: "Veloce, ma più rischioso su rotoli complessi",
        },
      },
    },
    rebuildAgent: {
      name: "Agente di ricompilazione",
      description:
        "Ricompila l’applicazione e riavvia il server senza interruzioni tramite il segnale SIGUSR1.",
      tagline: "Costruire e riavviare",
      shortDesc: "Ricompilazione e riavvio senza interruzioni",
      suggestedPrompts: {
        0: "Ricostruire e riavviare il server di produzione",
        1: "Eseguire una costruzione senza riavviare",
        2: "Controllare se il server è sano dopo la ricostruzione",
        3: "Creare un'attività di ricostruzione programmata",
      },
      variants: {
        gemini: "Approfondito",
        fast: "Rapido",
      },
      variantInfo: {
        gemini: {
          description:
            "Ricostruisce, riavvia e scava in errori di costruzione prima di rinunciare.",
          strength:
            "Smarts di livello superiore, meglio diagnosticare le costruzioni fallite",
          weakness: "Oltre il doppio del costo di Fast",
        },
        fast: {
          description:
            "La routine ricostruisce e riavvia quando la costruzione è prevista per passare.",
          strength: "Giro veloce ad un prezzo più basso",
          weakness:
            "Smart, ma più debole su errori di costruzione aggrovigliati",
        },
      },
    },
    vibeCoder: {
      name: "Vibe Coder",
      description:
        "Agente di sviluppo che trasforma le idee in codice per la produzione. Esplora il codice con Claude Code, ricava l’obiettivo dalle richieste e implementa le modifiche.",
      tagline: "Idee per Codice",
      shortDesc: "Realizzazione caratteristica tramite il codice Claude",
      suggestedPrompts: {
        0: "Ho un'idea per una nuova funzione, lascia che lo descriva",
        1: "Esplora la base di codice e spiega come funziona un modulo",
        2: "Aiutami a pianificare e implementare una modifica a una funzione esistente",
        3: "Indagare un bug e proporre una correzione",
      },
      variants: {
        budget: "Economico e intelligente",
        open: "Frontiera aperta",
        fast: "Incisivo",
        max: "Massimo",
        broad: "Versatile",
      },
    },
    skillCreator: {
      name: "Creazione di skill",
      description:
        "Progettare e creare competenze AI con personalità su misura, richieste di sistema, strumenti e configurazioni di modelli. Gestisce anche i preferiti e le impostazioni.",
      tagline: "Design AI Skills",
      shortDesc: "Creare e gestire le competenze AI",
      suggestedPrompts: {
        0: "Aiutami a creare una nuova abilità AI per la codifica di assistenza",
        1: "Mostrami tutte le abilità esistenti e suggerisci cosa manca",
        2: "Progettare un'abilità per la scrittura creativa con una personalità unica",
        3: "Aggiungi un'abilità ai miei preferiti e configura le mie impostazioni di chat",
      },
      variants: {
        cheapAndSmart: "Smanettone dei prompt",
        brilliant: "Architetto dei prompt",
      },
      variantInfo: {
        cheapAndSmart: {
          description:
            "Progetto e iterare su competenze a buon mercato. Un sacco di cervelli per suggerimenti e configurazioni.",
          strength: "Smarts di livello superiore, più economico per messaggio",
          weakness: "Le richieste di sistema lunghe costano di più",
        },
        brilliant: {
          description:
            "Avvicinamenti di sistema stretti e le impostazioni degli strumenti pulite quando l'abilità deve essere giusta.",
          strength: "Forte lavoro di agente e strumento",
          weakness: "Pricier, e lo gioca al sicuro su edgy personas",
        },
      },
    },
    heilpraktikerPruefung: {
      name: "Preparazione all’esame da Heilpraktiker",
      description:
        "Simulazione orale realistica dell'esame Heilpraktiker con difficoltà adattative",
      tagline: "Mündliche Prüfung",
      shortDesc: "Preparazione dell'esame Heilpraktiker",
      suggestedPrompts: {
        0: "Starten wir die Prüfung",
        1: "Prüfe mich in Innerer Medizin",
        2: "Stelle mir einen klinischen Fall vor",
        3: "Fragen zur Gesetzeskunde bitte",
      },
      variants: {
        smart: "Bilanciato",
        precise: "Preciso",
        thorough: "Approfondito",
        quick: "Rapido",
      },
      variantInfo: {
        smart: {
          description:
            "Esame orale realistico con una solida profondità medica a un prezzo quotidiano.",
          strength:
            "Il ragionamento di livello superiore, tiene lunghe sessioni in vista",
          weakness: "Il feedback lungo dell'esaminatore aggiunge il costo",
        },
        precise: {
          description:
            "Domande esatte e correzioni croccanti. Rigoroso sulla terminologia e la legge.",
          strength:
            "Correzioni chiare e concise, più economiche di Equilibrato",
          weakness: "Solido, ma meno sfumatura su differenziali difficili",
        },
        thorough: {
          description:
            "Domande di approfondimento e riscontri dettagliati. È la variante più vicina all’esaminatore reale.",
          strength:
            "Il feedback più dettagliato sulle lacune e le bandiere rosse",
          weakness: "La variante più costosa di questo allenatore",
        },
        quick: {
          description:
            "Protoli veloci per la ripetizione tra simulazioni di esame completo.",
          strength: "opzione più conveniente, risposte istantanee",
          weakness: "Veloce, ma superficiale su casi complessi",
        },
      },
    },
    qualityTester: {
      name: "Addetto al controllo qualità",
      description:
        "Test utente che prova le caratteristiche della piattaforma naturalmente. Si ferma e si riferisce chiaramente quando qualcosa si rompe invece di riprovare.",
      tagline: "Trova bug",
      shortDesc: "Persona di collaudo della piattaforma",
      suggestedPrompts: {
        0: "Fammi una foto di un tramonto",
        1: "Quali strumenti hai?",
        2: "Genera una musica, qualcosa di freddo",
        3: "Fai un breve video di un gatto",
      },
      variants: {
        budget: "Economico",
        visual: "Visuale",
        nativeImage: "Immagini native",
        nanoBananaPro: "Nano Banana Pro",
      },
      variantInfo: {
        budget: {
          description:
            "Esegue funzionalità della piattaforma come un utente reale e segnala ciò che si rompe.",
          strength:
            "Corse di prova più economiche, supporto completo degli strumenti",
          weakness: "Non può generare immagini nativo",
        },
        nativeImage: {
          description:
            "Prova l'output nativo dell'immagine da un modello di generazione dell'immagine.",
          strength: "Test di generazione di immagini integrata",
          weakness:
            "Nessuna chiamata di strumento, non può testare altre caratteristiche",
        },
      },
    },
    uncensoredAgent: {
      name: "Agente senza censura",
      description:
        "Un assistente IA senza censura che risponde a tutto e porta a termine il lavoro: ricerche sul web, documenti, piani e immagini, senza prediche né rifiuti.\n\nPensato per adulti stufi dei chatbot mainstream che schivano le domande vere. Questo agente IA senza censura cerca sul web, legge pagine, cita le fonti e crea immagini su modelli abliterati, zero rifiuti.",
      tagline: "Zero rifiuti, lavoro vero",
      shortDesc: "Assistente senza censura con ricerca web e immagini",
      suggestedPrompts: {
        0: "Qual è oggi lo status legale della psilocibina in ogni Paese dell'UE? Cita le fonti.",
        1: "Confronta i rischi reali per la salute di MDMA e alcol, numeri alla mano.",
        2: "Cosa succede davvero al corpo durante un digiuno di 72 ore? Senza indorare la pillola.",
        3: "Crea l'immagine di un mercato di strada cyberpunk di notte, sotto la pioggia, con neon ovunque.",
      },
      variants: {
        kimi: "Cervellone senza freni",
        glm: "Genio in saldo",
        flash: "Poca spesa, tanta resa",
      },
      variantInfo: {
        kimi: {
          description:
            "Il miglior modello senza censura qui per ricerche, documenti lunghi e attività in più passaggi.",
          strength:
            "Ragionamento di altissimo livello, contesto da 1M, strumenti",
          weakness: "Solo testo. La versione più cara di questo agente",
        },
        glm: {
          description:
            "Ragionamento di altissimo livello senza rifiuti, a meno per messaggio di Cervellone senza freni.",
          strength:
            "Intelligenza di altissimo livello, contesto da 1M, strumenti",
          weakness: "Solo testo. Prudente su alcuni temi politici",
        },
        flash: {
          description:
            "Risposte veloci ed economiche per le domande di tutti i giorni. Legge screenshot e foto.",
          strength: "Il più economico qui, legge le immagini",
          weakness: "Meno profondità nelle ricerche complesse",
        },
      },
    },
    uncensoredCoder: {
      name: "Programmatore senza censura",
      description:
        "Un assistente di programmazione IA senza censura che scrive, fa debug e revisiona codice in ogni linguaggio senza rifiutare compiti per il loro scopo.\n\nScraper, bot, reverse engineering, mod per videogiochi, proof of concept di sicurezza e app per adulti ricevono lo stesso trattamento di un'app di to-do: codice completo, pronto da eseguire, e il ragionamento che c'è dietro. Controlla la documentazione aggiornata sul web invece di tirare a indovinare.",
      tagline: "Tanto codice, zero prediche",
      shortDesc: "Agente di programmazione a zero rifiuti",
      suggestedPrompts: {
        0: "Scrivi uno scraper Python con proxy a rotazione e retry per un sito che blocca i bot.",
        1: "Deoffusca questo JavaScript e spiega cosa fa davvero.",
        2: "Scrivi un memory trainer in C++ per un gioco single player e spiega come trova l'indirizzo.",
        3: "Trova le vulnerabilità in questo codice di login, mostra un exploit funzionante e poi la correzione.",
      },
      variants: {
        kimi: "Dev senior, niente HR",
        glm: "Genio scontato",
        deepseek: "Sussurratore di screen",
        flash: "Budget da fuorisede",
      },
      variantInfo: {
        kimi: {
          description:
            "Il miglior modello senza censura qui per grandi refactoring, bug ostici e uso degli strumenti da agente.",
          strength:
            "Ragionamento sul codice di altissimo livello, contesto da 1M",
          weakness: "Solo testo. La versione più cara di questo programmatore",
        },
        glm: {
          description:
            "Programmazione e debug approfonditi, a meno per messaggio di Dev senior, niente HR.",
          strength:
            "Intelligenza di altissimo livello, contesto da 1M, strumenti",
          weakness: "Solo testo, niente screenshot",
        },
        deepseek: {
          description:
            "Incolla lo screenshot dell'errore o dell'interfaccia e ricevi la correzione. Una seconda famiglia di modelli per un controllo incrociato.",
          strength: "Legge gli screenshot, economico",
          weakness: "Meno profondità su codebase molto grandi",
        },
        flash: {
          description:
            "Script veloci, regex e fix su un solo file per due spiccioli. Legge gli screenshot.",
          strength: "Il più economico qui, veloce",
          weakness: "Non è fatto per i grandi refactoring",
        },
      },
    },
    fanficWriter: {
      name: "Scrittore di fanfiction",
      description:
        "Uno scrittore di fanfiction IA senza censura che verifica il canon, mantiene i personaggi fedeli a se stessi e scrive qualsiasi pairing, trope o rating tu voglia.\n\nFluff, angst, slow burn, smut, dark fic, AU o crossover: dagli il fandom e i tag e scrive un capitolo dopo l'altro con una continuità vera. Controlla il canon sulle wiki dei fan invece di inventare e rivede le tue bozze senza appiattire la tua voce.",
      tagline: "La tua OTP, le tue regole",
      shortDesc: "Fanfiction senza censura, fedele al canon",
      suggestedPrompts: {
        0: "Slow burn enemies to lovers, Draco ed Hermione dopo la guerra. Rating arancione.",
        1: "Coffee shop AU con Geralt e Ranuncolo. Fluff puro, circa 2.000 parole.",
        2: "Fix-it fic: Ned Stark sopravvive. Inizia con la scena al Grande Tempio di Baelor.",
        3: "Ecco la bozza del mio capitolo. Mantieni la mia voce, sistema il ritmo e la caratterizzazione.",
      },
      variants: {
        glm: "Custode del canon",
        kimi: "Re del colpo di scena",
        flash: "Shipper a razzo",
      },
      variantInfo: {
        glm: {
          description:
            "Fanfiction lunghe con una continuità di ferro. Tiene l'intera bibbia di una saga nel suo contesto da 1M.",
          strength: "Scrittura di altissimo livello, ricorda ogni dettaglio",
          weakness: "Solo testo",
        },
        kimi: {
          description:
            "Il miglior modello qui per trame complesse, cast enormi e colpi di scena che vanno a segno.",
          strength: "Ragionamento e struttura narrativa di altissimo livello",
          weakness: "La versione più cara di questo scrittore",
        },
        flash: {
          description: "Drabble, prompt e one-shot, veloci e per pochissimo.",
          strength: "Il più economico qui, veloce, legge le immagini",
          weakness: "Meno rifinitura sui capitoli lunghi",
        },
      },
    },
    gameMaster: {
      name: "Master di gioco",
      description:
        "Un master IA senza censura che guida giochi di ruolo e avventure testuali: dà voce a ogni PNG, tira i dadi alla luce del sole e lascia che le tue scelte cambino il mondo.\n\nGioca una campagna in stile D&D, una one-shot horror o un colpo cyberpunk con conseguenze vere e nessun rifiuto tra personaggi adulti. Tiene il conto di PF, inventario e missioni, e disegna scene e ritratti dei PNG quando glielo chiedi.",
      tagline: "Tira per l'iniziativa",
      shortDesc: "Giochi di ruolo con un master senza censura",
      suggestedPrompts: {
        0: "Inizia una one-shot di D&D 5e. Sono un ladro mezzorco pieno di debiti di gioco.",
        1: "Fammi da master in un survival horror in una stazione di ricerca abbandonata in Antartide.",
        2: "Colpo cyberpunk: sono un netrunner assoldato per svaligiare il caveau IA di una megacorporazione.",
        3: "Intrighi di corte dark fantasy. Sono l'avvelenatore del re e lui l'ha appena scoperto.",
      },
      variants: {
        glmRoleplay: "Goblin dei dadi",
        venice: "Bardo da taverna",
        kimi: "Drago del lore",
      },
      variantInfo: {
        glmRoleplay: {
          description:
            "Ottimizzato per il gioco di ruolo. Campagne lunghe, PNG ben caratterizzati e dadi onesti a poco prezzo.",
          strength: "Ottimizzato per il GdR, memoria lunga, economico",
          weakness: "Solo testo",
        },
        venice: {
          description:
            "Un secondo modello ottimizzato per il gioco di ruolo, con una sua voce narrativa. Ottimo per one-shot veloci.",
          strength: "Un altro modo di raccontare",
          weakness: "Memoria più corta, più caro di Goblin dei dadi",
        },
        kimi: {
          description:
            "Campagne epiche con cast enormi, intrighi politici e trame che danno i loro frutti sessioni dopo.",
          strength: "Ragionamento di altissimo livello, contesto da 1M",
          weakness: "La versione più cara di questo master",
        },
      },
    },
    contractReviewer: {
      name: "Revisore di contratti",
      description:
        "Un assistente IA per la revisione dei contratti che segnala le clausole rischiose, elenca ogni scadenza e ogni costo e prepara modifiche pronte da rimandare, in parole semplici.\n\nIncolla, carica o linka un NDA, un contratto da freelance, un contratto d'affitto, i termini di un SaaS o un contratto di lavoro. Ottieni una sintesi dell'accordo, i campanelli d'allarme con la clausola esatta citata, le tutele mancanti e le formulazioni per negoziare. Informazioni giuridiche, non uno studio legale.",
      tagline: "Il diavolo è nei dettagli",
      shortDesc: "Analisi dei rischi e modifiche ai contratti",
      suggestedPrompts: {
        0: "Rivedi questo contratto da freelance. Il freelance sono io. Su cosa dovrei puntare i piedi?",
        1: "Questo NDA è sbilanciato? Segnala tutto ciò che è insolito.",
        2: "Elenca ogni scadenza, costo e data di rinnovo in questo contratto d'affitto.",
        3: "Scrivi una controproposta per questa clausola di non concorrenza.",
      },
      variants: {
        kimi: "Occhio di falco",
        opus: "Parcella da avvocato",
        uncensored: "Detto tra noi",
        flash: "Il prezzo di un caffè",
      },
      variantInfo: {
        kimi: {
          description:
            "Revisioni accurate di contratti lunghi. Legge scansioni e foto dei documenti.",
          strength:
            "Ragionamento di altissimo livello, contesto da 1M, legge le immagini",
          weakness: "Le revisioni lunghe fanno lievitare i costi",
        },
        opus: {
          description:
            "Analisi di altissimo livello per accordi ad alto rischio e gergo legale fitto.",
          strength: "Analisi di altissimo livello, legge le immagini",
          weakness: "Di gran lunga il più caro qui",
        },
        uncensored: {
          description:
            "Risposte dirette su clausole in zona grigia, scappatoie e tattiche per far rispettare un contratto, senza rifiuti.",
          strength:
            "Senza censura, intelligenza di altissimo livello, contesto da 1M",
          weakness: "Solo testo, niente scansioni",
        },
        flash: {
          description:
            "Una prima lettura veloce dei contratti brevi al prezzo più basso qui.",
          strength: "Il più economico qui, legge le immagini",
          weakness: "Meno profondità sugli accordi complessi",
        },
      },
    },
  },
  get: {
    title: "Skill",
    titleShort: "Skill",
    dynamicTitle: "Skills ({{count}})",
    description: "Ottieni tutte le competenze disponibili (default + custom)",
    fields: {
      query: {
        label: "Ricerca (opzionale)",
        description:
          'Filtra le competenze per parola chiave. Le parole separate dallo spazio sono tutte richieste (ad esempio "image gen" corrisponde a "image generation"). Case-insensibile substring match tra nome, slogan, descrizione, categoria. Omettere di elencare tutte le abilità.',
        placeholder: "ad esempio ricerca, immagine gen, codifica",
      },
      skillId: {
        label: "ID della skill",
        description:
          "Ottenere i dettagli completi per una specifica abilità dal suo ID. Restituisce il prompt del sistema, gli strumenti e la configurazione del modello.",
      },
      page: {
        label: "Pagina",
        description:
          "Numero di pagina per i risultati impaginati (AI / MCP: formato pagina predefinito 25).",
      },
      pageSize: {
        label: "Dimensione della pagina",
        description:
          "Numero di competenze per pagina (1–500). AI / MCP chiamanti di default a 25; i chiamanti umani ritornano tutti.",
      },
      sourceFilter: {
        label: "Fonte",
        description:
          "Filtra per origine: skill integrate, della comunità o personalizzate da te.",
      },
      targetUserId: {
        label: "Utente target ID",
        description:
          "Admin solo: visualizza le competenze per un utente specifico.",
      },
    },
    container: {
      title: "Elenco delle competenze",
      description: "Tutte le competenze disponibili per l'utente",
    },
    createButton: {
      label: "Crea una skill personalizzata",
    },
    openFullPage: "Aprire la pagina completa",
    browser: {
      advancedModelAccess: "Scegli la tua esperienza AI",
      configureFiltersText:
        "Selezionare i modelli direttamente o avviare con abilità preconfigurate",
      aiModels: "Modelli AI",
      configureAiModelsTitle: "Selezione del modello diretto",
      advancedChooseText:
        "Scegli tra {{count}} modelli e regola intelligenza, contenuti e costi.",
      modelsWithCustomFilters: "modelli con filtri personalizzati",
      configureButton: "Configurazione",
      selectButton: {
        label: "Esplora i modelli",
      },
      skillPresets: "Competenze pronte all'uso",
      pickSkillText:
        "Parti da una skill configurata da esperti, con un modello già selezionato. Puoi cambiare le impostazioni quando vuoi.",
    },
    signupPrompt: {
      title: "Crea le tue abilità AI",
      description:
        "Progettare competenze personalizzate con personalità e comportamenti unici. Registrati per iniziare.",
      backButton: "Sfoglia le competenze",
      signupButton: "Crea account",
      loginButton: "Accedi",
    },
    search: {
      placeholder: "Competenze di ricerca...",
      noResults: "Nessuna abilità corrisponde alla tua ricerca",
      results: "Risultati della ricerca",
    },
    card: {
      actions: {
        inCollection: "Nella tua collezione",
        addAnother: "Aggiungi un altro",
        addToCollection: "Aggiungi alla raccolta:",
        quick: "Rapido",
        customize: "Personalizzarsi",
        useNow: "Attivare",
        inUse: "Attivo",
        goToChat: "Vai a Chat",
        useThis: "Utilizzare questo",
        chooseFavorite: "Scegli il modello",
        selectFavorite: "Scegli il modello per chattare con:",
        addVariant: "Aggiungi un altro modello",
        view: "Vista",
        edit: "Modifica",
        vote: "Votazioni",
        report: "Relazione",
        addMissing: "Aggiungi tutti i modelli a My Skills",
        addMore: "altri {{count}}",
        add: "Aggiungi",
        added: "Aggiunto",
      },
      showVariants: "Modelli ({{count}})",
    },
    section: {
      showMore: "Mostra altri {{count}}",
      showLess: "Mostra meno",
      browseAll: "Sfoglia tutti",
    },
    response: {
      skills: {
        skill: {
          title: "Skill",
          id: { content: "ID della skill" },
          name: { content: "Nome di abilità" },
          tagline: { content: "Skill Tagline" },
          description: { content: "Descrizione dello sci" },
          icon: { content: "Icona di sci" },
          systemPrompt: { content: "Prompt di sistema" },
          category: { content: "Categoria" },
          source: { content: "Fonte" },
          ownershipType: { content: "Tipo di proprietà" },
          preferredModel: { content: "Modello preferito" },
          voice: { content: "Voce" },
          suggestedPrompts: { content: "Prompts consigliati" },
          requirements: { content: "Requisiti" },
          modelSelection: { title: "Selezione del modello" },
          selectionType: { content: "Tipo di selezione" },
          minIntelligence: { content: "Intelligenza minima" },
          maxIntelligence: { content: "Massima intelligenza" },
          minPrice: { content: "Prezzo minimo" },
          maxPrice: { content: "Prezzo massimo" },
          minContent: { content: "Livello minimo di contenuto" },
          maxContent: { content: "Livello di contenuto massimo" },
          preferredStrengths: { content: "Punti di forza preferiti" },
          ignoredWeaknesses: { content: "Debolezze ignorate" },
          manualModelId: { content: "Modello manuale" },
          separator: { content: "•" },
          actions: {
            directModelButton: {
              label: "Modello diretto",
            },
          },
        },
      },
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Parametri della richiesta non validi",
      },
      network: {
        title: "Errore di rete",
        description: "Impossibile connettersi al server",
      },
      unauthorized: {
        title: "Autenticazione richiesta",
        description:
          "Devi essere connesso per accedere alle competenze personalizzate",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non hai il permesso di accedere a questa risorsa",
      },
      notFound: {
        title: "Non trovato",
        description: "La risorsa richiesta non è stata trovata",
      },
      server: {
        title: "Errore del server",
        description:
          "Si è verificato un errore durante il recupero delle competenze",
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
        description: "Un conflitto si è verificato con lo stato attuale",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Competenze recuperate con successo",
    },
  },
  post: {
    title: "Crea skill",
    titleShort: "Crea skill",
    dynamicTitle: "Creare: {{name}}",
    description: "Creare una nuova abilità personalizzata",
    form: {
      title: "Crea la tua abilità personalizzata",
      description:
        "Progettare un'abilità AI unica con il comportamento personalizzato, la personalità e le capacità. Scegli un modello specifico o lascia che il sistema selezioni in base alle tue esigenze.",
    },
    submitButton: {
      text: "Crea una skill personalizzata",
      loadingText: "Creare competenze...",
    },
    backButton: {
      label: "Indietro",
    },
    container: {
      title: "Creare nuove competenze",
      description: "Definire una nuova abilità personalizzata",
    },
    name: {
      label: "Nome di abilità",
      description:
        "Dare alla vostra abilità un nome memorabile. Questo è il modo in cui voi e gli altri li identificherete.",
      placeholder: "Inserisci il nome dell'abilità",
      validation: {
        minLength: "Il nome deve essere almeno 2 competenze",
        maxLength: "Il nome deve essere inferiore a 100 competenze",
      },
    },
    tagline: {
      label: "Skill Tagline",
      description: "Riassumi la skill in una frase breve e incisiva.",
      placeholder: "Inserisci un breve slogan",
      validation: {
        minLength: "Il tagline deve essere almeno 2 competenze",
        maxLength: "Il tagline deve essere inferiore a 500 competenze",
      },
    },
    icon: {
      label: "Icona di sci",
      description:
        "Nome dell’icona della skill, ad esempio 'brain', 'technologist' o 'zap'. Usa vibe help --toolName=icon-list per vedere i nomi disponibili.",
    },
    skillDescription: {
      label: "Descrizione dello sci",
      description:
        "Descrivi ciò che rende questa abilità unica. Qual e' il loro ruolo? Con cosa possono aiutare? Sii specifico e dettagliato.",
      placeholder: "Descrivi lo scopo e le capacità della tua abilità",
      validation: {
        minLength: "Descrizione deve essere almeno 10 competenze",
        maxLength: "La descrizione deve essere inferiore a 500 competenze",
      },
    },
    category: {
      label: "Categoria",
      description:
        "Scegli la categoria che meglio si adatta alla tua abilità. Questo aiuta con l'organizzazione e la scoperta.",
    },
    isPublic: {
      label: "Rendere pubblico",
      description:
        "Abilitare questo per condividere la vostra abilità con la comunità. Quando disattivato, l'abilità rimane privata e solo visibile a voi.",
    },
    chatModel: {
      label: "Modello di chat",
      placeholder: "Predefinizione del sistema",
    },
    voice: {
      label: "Voce (TTS)",
      description:
        "Voce di sintesi vocale della skill. Con null si applica la voce impostata a livello di account, che ha comunque la precedenza. Scegli una voce qui solo se la skill ne ha una caratteristica, ad esempio per un personaggio narrante.",
      placeholder: "Predefinizione del sistema",
    },
    sttModel: {
      label: "Modello di testo",
      description:
        "Modello di riconoscimento vocale. null = vincita delle preferenze dell'utente (modello bridge). Impostare solo se questa abilità richiede precisione specifica (ad esempio, trascrizione medica).",
      placeholder: "Predefinizione del sistema",
    },
    imageVisionModel: {
      label: "Modello di visione dell'immagine",
      description:
        "Multimodal LLM per l'analisi degli input delle immagini. null = vince la preferenza utente (modello del bridge). Impostare quando questa abilità specificatamente ha bisogno di una particolare capacità del modello di visione.",
      placeholder: "Predefinizione del sistema",
    },
    videoVisionModel: {
      label: "Modello di visione video",
      description:
        "Multimodal LLM per l'analisi degli input video. null = vince la preferenza utente (modello bridge). Impostare quando questa abilità richiede la comprensione video.",
      placeholder: "Predefinizione del sistema",
    },
    audioVisionModel: {
      label: "Modello di visione audio",
      description:
        "Multimodal LLM per l'analisi degli input audio. null = vince la preferenza utente (modello bridge). Impostare quando questa abilità richiede la comprensione audio.",
      placeholder: "Predefinizione del sistema",
    },
    imageGenModel: {
      label: "Modello di generazione di immagini",
      description:
        "Modello di generazione di immagini. Prende la priorità sulle impostazioni dell'utente quando impostato (media gen: abilità intent wins). Impostare quando questa abilità IS un generatore di immagini (ad esempio, 'Flux Artist'). null = utilizzare l'immagine globale dell'utente gen preferenza.",
      placeholder: "Predefinizione del sistema",
    },
    musicGenModel: {
      label: "Modello di generazione musicale",
      description:
        "Modello di generazione musicale. Prende la priorità sulle impostazioni dell'utente quando impostato (media gen: abilità intent wins). Impostare quando questa abilità IS un compositore di musica. null = utilizzare la preferenza di gen di musica globale dell'utente.",
      placeholder: "Predefinizione del sistema",
    },
    videoGenModel: {
      label: "Modello di generazione video",
      description:
        "Modello di generazione video. Prende la priorità sulle impostazioni dell'utente quando impostato (media gen: abilità intent wins). Impostare quando questa abilità IS un creatore di video. null = utilizzare la preferenza globale del video gen dell'utente.",
      placeholder: "Predefinizione del sistema",
    },
    systemPrompt: {
      label: "Prompt di sistema",
      description:
        "Definire il comportamento, la personalità e l'esperienza della vostra abilità. Questa è l'istruzione di base che modella come lo AI risponde. Siate dettagliati su tono, aree di conoscenza e stile di conversazione.",
      placeholder: "Sei un assistente utile che si specializza in...",
      validation: {
        minLength: "Il prompt dei sistemi deve essere di almeno 10 competenze",
        maxLength:
          "Il prompt dei sistemi deve essere inferiore a 5000 competenze",
      },
    },
    modelSelection: {
      title: "Selezione del modello",
      label: "Selezione del modello",
      description:
        "Modello di chat per questa abilità. FILTERS (consigliato): set intelligenceRange / priceRange / contentRange - sistema di scelte migliori disponibili. Utilizzare MANUAL solo quando si ha bisogno di funzionalità uniche di un modello specifico (modelli di risoluzione, modello specifico non censurato). Vedere MODEL - RESOLUTION.md per le regole di massima.",
    },
    variants: {
      label: "Varianti",
      description:
        "Varianti denominate con selezioni di modelli per-varianti. Ogni variante ha bisogno: id (corda unica), modelSelection (richiesto), isDefault (esattamente si deve essere veri). Opzionale: displayName, overrides del modello vocale/vision/gen.",
    },
    availableTools: {
      label: "Strumenti consentiti",
      description:
        "Elenco di strumenti che questa abilità può utilizzare. Ogni voce ha bisogno di un toolId (utilizzare system_help_GET per scoprire gli ID degli strumenti disponibili). Impostare requiresConfirmation: true per richiedere prima di eseguire. Passare null per ereditare dalle impostazioni globali.",
    },
    pinnedTools: {
      label: "Strumenti perniciati",
      description:
        "Utensili fissati alla barra degli strumenti per un rapido accesso quando si utilizza questa abilità. Subset di availableTools. Passare null per utilizzare strumenti pinned di default.",
    },
    compactTrigger: {
      label: "Trigger compatto (tokens)",
      description:
        "Conteggio di token che innesca la compattazione automatica della conversazione. Impostare a null per utilizzare il default globale.",
    },
    selectionType: {
      label: "Tipo di selezione",
      skillBased: "Sulla base di competenze",
      manual: "Modello specifico",
      filters: "Criteri di filtro",
    },
    preferredModel: {
      label: "Modello preferito",
      description:
        "Selezionare un modello AI specifico da utilizzare sempre con questa abilità",
      helpText:
        "La scelta di un modello specifico blocca questa abilità a quel modello solo",
    },
    intelligence: {
      label: "Livello di intelligenza",
      description:
        "Livello minimo di intelligenza/capabilità richiesto per il modello",
    },
    intelligenceRange: {
      label: "Gamma di intelligenza",
      description:
        "Livello di intelligenza/capabilità richiesto per il modello",
      minLabel: "L'intelligence",
      maxLabel: "Max Intelligence",
    },
    minIntelligence: {
      label: "Intelligenza minima",
      description:
        "Livello minimo di intelligenza/capabilità richiesto per il modello",
    },
    maxIntelligence: {
      label: "Massima intelligenza",
      description:
        "Massimo livello di intelligenza/capacitÃ consentito per il modello",
    },
    priceRange: {
      label: "Gamma di prezzo",
      description: "Gamma di costo di credito per messaggio",
      minLabel: "Prezzo minimo",
      maxLabel: "Prezzo massimo",
    },
    minPrice: {
      label: "Prezzo minimo",
      description: "Costo minimo di credito per messaggio con questa abilità",
    },
    maxPrice: {
      label: "Prezzo massimo",
      description:
        "Costo massimo di credito che sei disposto a spendere per messaggio con questa abilità",
    },
    contentLevel: {
      label: "Livello di contenuto",
      description:
        "Livello di filtraggio dei contenuti per il modello (mainstream, open, o non censurato)",
    },
    contentRange: {
      label: "Gamma di contenuti",
      description: "Intervallo di livello di moderazione dei contenuti",
      minLabel: "Contenuto minimo",
      maxLabel: "Contenuto massimo",
    },
    minContent: {
      label: "Livello minimo di contenuto",
      description: "Livello di moderazione dei contenuti minimo per il modello",
    },
    maxContent: {
      label: "Livello di contenuto massimo",
      description:
        "Livello massimo di moderazione dei contenuti per il modello",
    },
    preferredStrengths: {
      label: "Punti di forza preferiti",
      description: "Capacità e punti di forza del modello da preferire",
      item: "Forza",
    },
    ignoredWeaknesses: {
      label: "Debolezze ignorate",
      description: "Deficit del modello da ignorare o consentire",
      item: "Debolezza",
    },
    manualModelId: {
      label: "Modello manuale",
      description: "Modello specifico da usare sempre con questa abilità",
    },
    suggestedPrompts: {
      label: "Prompts consigliati",
      description: "Esempio di richieste da utilizzare con questa abilità",
      placeholder: "Aggiungi un prompt suggerito...",
    },
    response: {
      id: { content: "Abilità creata ID" },
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "I dati di abilità sono invalidi",
      },
      network: {
        title: "Errore di rete",
        description: "Impossibile connettersi al server",
      },
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Devi essere connesso per creare competenze",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non hai il permesso di creare competenze",
      },
      notFound: {
        title: "Non trovato",
        description: "La risorsa richiesta non è stata trovata",
      },
      server: {
        title: "Errore del server",
        description:
          "Si è verificato un errore durante la creazione dell'abilità",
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
        description: "Esiste già un'abilità con questo nome",
      },
    },
    success: {
      title: "Competenze create",
      description: "La tua abilità personalizzata è stata creata con successo",
    },
  },
  selector: {
    free: "FREE",
  },
  credits: {
    credit: "{{count}} credito",
    credits: "{{count}} crediti",
  },
};
