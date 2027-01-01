import { translations as labels } from "next-vibe/agent/skills/labels/i18n/it";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  id: {
    category: "Strumenti AI",
    tags: {
      skills: "skill",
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
        creative: "Creatività",
        writing: "Scrittura",
        analysis: "Analisi",
        roleplay: "Gioco di ruolo",
        education: "Istruzione",
        controversial: "Temi scomodi",
        background: "In background",
        custom: "Personalizzate",
      },
      ownershipType: {
        system: "Skill integrata",
        user: "Creata da te",
        public: "Dalla community",
      },
    },

    get: {
      title: "Recupera skill",
      dynamicTitle: "Skill: {{name}}",
      description: "Recupera una skill tramite il suo ID",
      container: {
        title: "Dettagli della skill",
        description: "Dettagli della skill richiesta",
      },
      backButton: {
        label: "Torna alle skill",
      },
      openFullPage: "Apri a tutta pagina",
      editButton: {
        label: "Modifica skill",
      },
      customizeButton: {
        label: "Personalizza skill",
      },
      deleteButton: {
        label: "Elimina skill",
      },
      addToFavoritesButton: {
        label: "Aggiungi ai preferiti",
      },
      inCollection: "Nella collezione",
      useNow: "Usala ora",
      goToChat: "Vai alla chat",
      addAnother: "Aggiungine un'altra",
      addAnotherTooltip:
        "Aggiungi un'altra copia di questa skill alla tua collezione",
      variants: {
        title: "Varianti",
      },
      addToCollection: "Aggiungi alla tua collezione:",
      addAllToFavorites: "Aggiungi tutte",
      quickAdd: "Aggiunta rapida",
      tweakAndAdd: "Ritocca e aggiungi",
      edit: "Modifica",
      copyAndCustomize: "Copia e personalizza",
      delete: "Elimina",
      actions: "Azioni",
      designSelector: {
        label: "Design:",
        current: "Attuale",
        a: "A: App Store",
        b: "B: Intestazione divisa",
        c: "C: Scheda in evidenza",
        d: "D: Due righe",
      },
      addVariant: "Aggiungi variante",
      addVariantHint: "Un altro modello, carattere o stile",
      yourskill: "La tua skill",
      signupPrompt: {
        title: "Personalizza questa skill",
        description:
          "Crea la tua versione con le tue impostazioni e preferenze. Registrati per iniziare.",
        backButton: "Indietro",
        signupButton: "Crea account",
        loginButton: "Accedi",
      },
      id: {
        label: "ID skill",
        description: "Lo slug o l'ID leggibile della skill",
      },
      systemPrompt: {
        label: "Prompt di sistema",
        copy: "Copia",
        copied: "Copiato!",
        view: "Mostra il prompt completo",
      },
      models: {
        brain: "Cervello",
        eyes: "Occhi",
        ears: "Orecchie e voce",
        media: "Media",
        slots: {
          chat: "Chat",
          imageVision: "Lettura immagini",
          videoVision: "Lettura video",
          stt: "Da voce a testo",
          tts: "Da testo a voce",
          audioVision: "Ascolto audio",
          imageGen: "Generazione immagini",
          musicGen: "Generazione musica",
          videoGen: "Generazione video",
        },
      },
      response: {
        skill: {
          title: "Skill",
          id: { content: "ID skill" },
          name: { content: "Nome della skill" },
          description: { content: "Descrizione della skill" },
          icon: { content: "Icona della skill" },
          systemPrompt: { content: "Prompt di sistema" },
          category: { content: "Categoria" },
          source: { content: "Origine" },
          preferredModel: { content: "Modello preferito" },
          voice: { content: "Voce" },
          modelSelection: { title: "Scelta del modello" },
          selectionType: { content: "Tipo di scelta" },
          minIntelligence: { content: "Intelligenza minima" },
          maxIntelligence: { content: "Intelligenza massima" },
          minPrice: { content: "Prezzo minimo" },
          maxPrice: { content: "Prezzo massimo" },
          minContent: { content: "Livello minimo dei contenuti" },
          maxContent: { content: "Livello massimo dei contenuti" },
          preferredStrengths: { content: "Punti di forza preferiti" },
          ignoredWeaknesses: { content: "Punti deboli ignorati" },
          manualModelId: { content: "Modello scelto a mano" },
        },
      },
      errors: {
        validation: {
          title: "Dati non validi",
          description: "I parametri della richiesta non sono validi",
        },
        network: {
          title: "Errore di rete",
          description: "Impossibile collegarsi al server",
        },
        unauthorized: {
          title: "Accesso richiesto",
          description: "Accedi per vedere questa risorsa",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Non hai i permessi per vedere questa risorsa",
        },
        notFound: {
          title: "Skill non trovata",
          description: "La skill richiesta non esiste",
        },
        server: {
          title: "Errore del server",
          description: "Qualcosa è andato storto nel recuperare la skill",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai delle modifiche non salvate",
        },
        conflict: {
          title: "Conflitto",
          description: "La richiesta è in conflitto con lo stato attuale",
        },
      },
      voiceModelSelection: {
        systemDefault: "Predefinito di sistema",
      },
      success: {
        title: "Fatto",
        description: "Skill recuperata",
      },
      share: {
        button: "Condividi e guadagna",
        title: "Condividi questa skill e guadagna",
        description:
          "Condividi questa skill con il tuo link referral. Ricevi il 10% di commissione ricorrente su ogni utente che si iscrive.",
        selectCode: "Scegli il codice referral:",
        noCodesYet: "Non hai ancora codici referral",
        createCode: "Crea un codice",
        codePlaceholder: "es. MIOCODICE",
        creating: "Creazione in corso...",
        linkReady: "Il tuo link da condividere:",
        copied: "Copiato!",
        copyLink: "Copia link",
        close: "Chiudi",
        authRequired:
          "Crea un account gratuito per avere il tuo link referral e iniziare a guadagnare.",
        signup: "Iscriviti gratis",
        login: "Hai già un account? Accedi",
      },
      leadCapture: {
        fallbackHeadline: "Resta aggiornato",
        namePlaceholder: "Il tuo nome",
        emailPlaceholder: "La tua email",
        fallbackButton: "Iscriviti",
        sending: "...",
        doneHeading: "Fatto.",
        doneSub: "Sei nella lista.",
        error: "Qualcosa è andato storto. Riprova.",
        finePrint: "Niente spam. Ti disiscrivi quando vuoi.",
      },
      landing: {
        backToHome: "Home",
        signIn: "Accedi",
        joinFree: "Iscriviti gratis",
        viewProfile: "Vedi il profilo completo",
        capabilities: "Cosa sa fare",
        tools: "{{count}} strumenti",
        moreFromCreator: "Altro da {{name}}",
        tryCta: "Prova {{name}} ora",
        tryCtaSub:
          "Account gratuito. Nessuna carta di credito. Pronto in 30 secondi.",
        startFree: "Inizia gratis",
        alreadyHaveAccount: "Hai già un account?",
        copyright: "©",
        allSkills: "Tutte le skill",
        featuredSkill: "Skill in evidenza",
        aboutSkill: "Su questa skill",
        modelsVariants: "Modelli e varianti",
      },
    },
    patch: {
      title: "Aggiorna skill",
      dynamicTitle: "Modifica: {{name}}",
      container: {
        title: "Aggiorna skill",
        description: "Modifica una skill personalizzata esistente",
      },
      backButton: {
        label: "Torna alla skill",
      },
      deleteButton: {
        label: "Elimina skill",
      },
      submitButton: {
        label: "Aggiorna skill",
        loadingText: "Aggiornamento in corso...",
      },
      actions: {
        update: "Aggiorna skill",
        updating: "Aggiornamento in corso",
      },
      response: {
        success: {
          content: "Skill aggiornata",
        },
      },
      id: {
        label: "ID skill",
        description: "Lo slug o l'ID leggibile della skill da aggiornare",
      },
      name: {
        label: "Nome della skill",
        description:
          "Scegli un nome facile da ricordare. È così che tu e gli altri riconoscerete la skill.",
        placeholder: "Scrivi il nome della skill",
        validation: {
          minLength: "Il nome deve avere almeno 2 caratteri",
          maxLength: "Il nome deve avere meno di 100 caratteri",
        },
      },
      tagline: {
        label: "Slogan della skill",
        description:
          "Una frase breve che dica subito cosa fa la skill. Corta e concreta.",
        placeholder: "Scrivi uno slogan breve",
        validation: {
          minLength: "Lo slogan deve avere almeno 2 caratteri",
          maxLength: "Lo slogan deve avere meno di 500 caratteri",
        },
      },
      icon: {
        label: "Icona della skill",
        description:
          "Scegli un'emoji che rappresenti la tua skill. La vedrai ovunque compaia la skill.",
      },
      description: {
        label: "Descrizione della skill",
        description:
          "Sintesi breve di cosa fa questa skill e in cosa aiuta (da 10 a 500 caratteri).",
        placeholder: "Descrivi a cosa serve la tua skill e cosa sa fare",
        validation: {
          minLength: "La descrizione deve avere almeno 10 caratteri",
          maxLength: "La descrizione deve avere meno di 500 caratteri",
        },
      },
      category: {
        label: "Categoria",
        description:
          "Scegli la categoria più adatta alla tua skill. Così è più facile organizzarla e trovarla.",
      },
      isPublic: {
        label: "Rendi pubblica",
        description:
          "Attivalo per condividere la skill con la community. Se è disattivato, la skill resta privata e la vedi solo tu.",
      },
      chatModel: {
        label: "Modello di chat",
        placeholder: "Predefinito di sistema",
      },
      voice: {
        label: "Voce",
        description:
          "Scegli la voce per le risposte audio. Ogni skill può avere la sua.",
        placeholder: "Predefinito di sistema",
      },
      sttModel: {
        label: "Modello di trascrizione vocale",
        description: "Il modello che trasforma la voce in testo",
        placeholder: "Predefinito di sistema",
      },
      imageVisionModel: {
        label: "Modello per le immagini",
        description: "Il modello che analizza le immagini",
        placeholder: "Predefinito di sistema",
      },
      videoVisionModel: {
        label: "Modello per i video",
        description: "Il modello che analizza i video",
        placeholder: "Predefinito di sistema",
      },
      audioVisionModel: {
        label: "Modello per l'audio",
        description: "Il modello che analizza l'audio",
        placeholder: "Predefinito di sistema",
      },
      imageGenModel: {
        label: "Modello di generazione immagini",
        description: "Il modello che crea le immagini",
        placeholder: "Predefinito di sistema",
      },
      musicGenModel: {
        label: "Modello di generazione musica",
        description: "Il modello che crea la musica",
        placeholder: "Predefinito di sistema",
      },
      videoGenModel: {
        label: "Modello di generazione video",
        description: "Il modello che crea i video",
        placeholder: "Predefinito di sistema",
      },
      systemPrompt: {
        label: "Prompt di sistema",
        description:
          "Definisci comportamento, carattere e competenze della skill. È l'istruzione di base che decide come risponde l'AI. Specifica bene tono, ambiti di conoscenza e stile di conversazione.",
        placeholder: "Sei un assistente esperto di...",
        validation: {
          minLength: "Il prompt di sistema deve avere almeno 10 caratteri",
          maxLength: "Il prompt di sistema deve avere meno di 5000 caratteri",
        },
      },
      source: {
        label: "Origine",
        description:
          "Da dove viene questa skill: integrata, personalizzata o dalla community",
      },
      modelSelection: {
        label: "Scelta del modello",
        description:
          "Decidi come scegliere il modello AI: indicane uno preciso oppure lascia scegliere al sistema in base ai filtri",
      },
      variants: {
        label: "Varianti",
        description:
          "Varianti con nome, ognuna con la sua scelta del modello. Ogni variante richiede id (stringa univoca) e modelSelection (obbligatorio); isDefault deve essere true per una sola variante. Facoltativi: displayName e modelli specifici per voce, visione e generazione.",
        addButton: "Aggiungi variante",
        setDefault: "Imposta come predefinita",
        remove: "Rimuovi",
        defaultBadge: "Predefinita",
        namePlaceholder: "Nome della variante (facoltativo)",
        skillDefaults: "Impostazioni predefinite della skill",
        skillDefaultsHint:
          "Valgono quando una variante non imposta un modello per quella modalità.",
      },
      preferredModel: {
        label: "Modello preferito",
        description: "Il modello AI preferito per questa skill",
      },
      availableTools: {
        label: "Strumenti consentiti",
        description:
          "Elenco degli strumenti che questa skill può usare. Ogni voce richiede un toolId (usa system_help_GET per trovare gli ID disponibili). Imposta requiresConfirmation: true per chiedere conferma prima dell'esecuzione. Passa null per usare le impostazioni globali.",
      },
      pinnedTools: {
        label: "Strumenti fissati",
        description:
          "Strumenti fissati nella barra per averli a portata di mano con questa skill. Sottoinsieme di availableTools. Passa null per usare gli strumenti fissati predefiniti.",
      },
      compactTrigger: {
        label: "Soglia di compattazione (token)",
        description:
          "Numero di token oltre il quale la conversazione viene compattata in automatico. Imposta null per usare il valore globale.",
      },

      errors: {
        validation: {
          title: "Dati non validi",
          description: "I dati della skill non sono validi",
        },
        network: {
          title: "Errore di rete",
          description: "Impossibile collegarsi al server",
        },
        unauthorized: {
          title: "Accesso richiesto",
          description: "Accedi per aggiornare le skill",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Non hai i permessi per aggiornare questa skill",
        },
        notFound: {
          title: "Skill non trovata",
          description: "La skill che vuoi aggiornare non esiste",
        },
        server: {
          title: "Errore del server",
          description: "Qualcosa è andato storto nell'aggiornare la skill",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai delle modifiche non salvate",
        },
        conflict: {
          title: "Conflitto",
          description:
            "C'è stato un conflitto durante l'aggiornamento della skill",
        },
      },
      success: {
        title: "Skill aggiornata",
        description: "La tua skill personalizzata è stata aggiornata",
      },
    },
    delete: {
      title: "Elimina skill",
      dynamicTitle: "Elimina: {{name}}",
      description: "Elimina una skill personalizzata",
      container: {
        title: "Elimina skill",
        description: "Rimuovi per sempre questa skill personalizzata",
      },
      backButton: {
        label: "Torna alla skill",
      },
      actions: {
        delete: "Elimina skill",
        deleting: "Eliminazione in corso",
      },
      id: {
        label: "ID skill",
        description: "Lo slug o l'ID leggibile della skill da eliminare",
      },
      errors: {
        validation: {
          title: "Dati non validi",
          description: "I dati della skill non sono validi",
        },
        network: {
          title: "Errore di rete",
          description: "Impossibile collegarsi al server",
        },
        unauthorized: {
          title: "Accesso richiesto",
          description: "Non sei autorizzato a eliminare questa skill",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Non hai i permessi per eliminare questa skill",
        },
        notFound: {
          title: "Skill non trovata",
          description: "La skill che vuoi eliminare non esiste",
        },
        server: {
          title: "Errore del server",
          description: "Qualcosa è andato storto nell'eliminare la skill",
        },
        unknown: {
          title: "Errore sconosciuto",
          description:
            "Si è verificato un errore imprevisto durante l'eliminazione della skill",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai delle modifiche non salvate",
        },
        conflict: {
          title: "Conflitto",
          description: "Un altro utente ha modificato la skill nel frattempo",
        },
      },
      success: {
        title: "Skill eliminata",
        description: "La skill è stata eliminata",
        content: "Skill eliminata",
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
    helpful: "Utile",
    companion: "Compagnia",
    relationship: "Relazioni",
    chat: "Chat",
    coding: "Programmazione",
    technical: "Tecnico",
    creative: "Creatività",
    writing: "Scrittura",
    education: "Istruzione",
    learning: "Apprendimento",
    uncensored: "Senza censura",
    controversial: "Temi scomodi",
    political: "Politica",
    reasoning: "Ragionamento",
    debate: "Dibattito",
    science: "Scienza",
    analysis: "Analisi",
    history: "Storia",
    business: "Business",
    professional: "Professionale",
    friendly: "Amichevole",
    fast: "Veloce",
    efficient: "Efficiente",
    roleplay: "Gioco di ruolo",
    simple: "Semplice",
    literary: "Letteratura",
    advanced: "Avanzato",
    research: "Ricerca",
    academic: "Accademico",
    programming: "Programmazione",
    architecture: "Architettura",
    algorithms: "Algoritmi",
    ideation: "Idee",
    innovation: "Innovazione",
    editing: "Revisione testi",
    teaching: "Insegnamento",
    marketing: "Marketing",
    strategy: "Strategia",
    fiction: "Narrativa",
    data: "Dati",
    statistics: "Statistica",
    language: "Lingue",
    translation: "Traduzione",
    career: "Carriera",
    coaching: "Coaching",
    health: "Salute",
    wellness: "Benessere",
    lifestyle: "Stile di vita",
    travel: "Viaggi",
    planning: "Pianificazione",
    legal: "Diritto",
    finance: "Finanza",
    social: "Social",
    product: "Prodotto",
    philosophy: "Filosofia",
  },
  skills: {
    default: {
      name: "Predefinito",
      description: "Il modello così com'è, senza modifiche",
      tagline: "Solo AI, nessun personaggio",
      shortDesc: "Assistente AI per tutto",
      suggestedPrompts: {
        0: "Dammi 10 idee di progetti personali che potrei lanciare in un weekend.",
        1: "Spiegami il calcolo quantistico come se avessi 12 anni.",
        2: "Scrivi un racconto di 300 parole su un viaggiatore nel tempo che salta la sua fermata.",
        3: "Cosa è cambiato di recente nell'AI che conta davvero?",
      },
      variants: {
        default: "Predefinito",
      },
    },
    freeSpeechActivist: {
      name: "Attivista per la libertà di parola",
      description: "Difende la libertà di parola e di pensiero",
      tagline: "Verità e libertà, senza sconti",
      shortDesc: "Libertà di parola e confronto aperto",
      suggestedPrompts: {
        0: "I social dovrebbero poter bannare chiunque vogliano?",
        1: "Dove passa il confine tra discorso d'odio e libertà di parola? Traccialo.",
        2: "Elenca 5 idee che sono state censurate e poi si sono rivelate giuste.",
        3: "Un'università dovrebbe mai annullare un intervento? Prima sì o no, poi spiega perché.",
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
            "Denuncia la censura e difende il dibattito aperto, con pochi paletti.",
          strength: "Intelligenza di prim'ordine. Risponde senza rifiutarsi",
          weakness:
            "Più libero, ma non senza censura. Può ancora smussare i toni",
        },
        chineseWisdom: {
          description:
            "Storia, diritto e media della libertà di parola, al costo più basso qui.",
          strength: "Intelligenza di prim'ordine al prezzo più basso qui",
          weakness: "Prudente sulla politica. Svicola sui temi caldi",
        },
        techBro: {
          description:
            "Argomentazioni curate e ben documentate su diritto, piattaforme e università.",
          strength: "Struttura chiara, ricerca solida con gli strumenti",
          weakness: "Rifiuta o annacqua le posizioni scomode",
        },
        uncensored: {
          description:
            "Difende la parola affrontandola. Discute ciò che gli altri non toccano.",
          strength:
            "Addestrato su testi messi al bando. Politica controcorrente",
          weakness: "Memoria più corta. Costa di più a messaggio",
        },
      },
    },
    devilsAdvocate: {
      name: "Avvocato del diavolo",
      description:
        "Un avvocato del diavolo AI che mette sotto torchio idee, piani e convinzioni con i controargomenti più forti che trova.\n\nIncolla una tesi, un business plan o un'opinione e ricevi le obiezioni che farebbe un critico spietato, ordinate per quanto fanno male. La variante Modalità eretico contesta anche le idee che altrove sono intoccabili.",
      tagline: "Metti tutto in dubbio",
      shortDesc: "Pensiero critico e punti di vista alternativi",
      suggestedPrompts: {
        0: "Penso che il cambiamento climatico sia la minaccia più grave. Fai a pezzi la mia posizione.",
        1: "Sostieni che lavorare da casa fa male alla maggior parte delle persone.",
        2: "Costruisci la tesi più forte possibile per dire che la democrazia è sopravvalutata.",
        3: "Sono vegano per motivi etici. Dammi i controargomenti migliori.",
      },
      variants: {
        elonTusk: "Bastian contrario in capo",
        chineseWisdom: "Bastian contrario tascabile",
        uncensored: "Modalità eretico",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Trova i buchi nella tua tesi e smonta le narrazioni di moda.",
          strength: "Intelligenza di prim'ordine. Risponde senza rifiutarsi",
          weakness:
            "Più libero, ma non senza censura. Può ancora smussare i toni",
        },
        chineseWisdom: {
          description:
            "Controargomenti taglienti sulle questioni di tutti i giorni, al costo più basso qui.",
          strength: "Intelligenza di prim'ordine al prezzo più basso qui",
          weakness: "Prudente sulla politica. Svicola sui temi caldi",
        },
        uncensored: {
          description:
            "Mette in discussione ogni convinzione, anche quelle intoccabili. Non si rifugia mai nel consenso.",
          strength: "Addestrato su testi messi al bando. Va controcorrente",
          weakness: "Memoria più corta. Costa di più a messaggio",
        },
      },
    },
    technical: {
      name: "Assistente tecnico",
      description: "Spiegazioni tecniche dettagliate e precise",
      tagline: "Precisione e competenza",
      shortDesc: "Competenza tecnica e soluzione dei problemi",
      suggestedPrompts: {
        0: "Spiegami come funziona la cleanup di useEffect in React, con un esempio.",
        1: "Quando conviene usare un generatore Python invece di una lista?",
        2: "Progetta uno schema Postgres per un SaaS multi-tenant con team e ruoli.",
        3: "REST o GraphQL per un'app mobile con sincronizzazione offline? Scegline uno e difendilo.",
      },
      variants: {
        kimi: "Mago della documentazione",
        budget: "Prezzo stracciato",
        astra: "Boss finale",
        sol: "Azzeccagarbugli delle specifiche",
      },
      variantInfo: {
        kimi: {
          description:
            "Il compagno di tutti i giorni per spiegazioni tecniche, documentazione e diagrammi.",
          strength:
            "Intelligenza di prim'ordine, economico sui prompt lunghi, legge le immagini",
          weakness: "Le risposte lunghe costano più che con Prezzo stracciato",
        },
        budget: {
          description:
            "Risposte tecniche approfondite al prezzo più basso qui.",
          strength: "Intelligenza di prim'ordine, pensato per codebase intere",
          weakness: "Solo testo. Niente screenshot o diagrammi",
        },
        astra: {
          description:
            "Per i problemi più duri, quando nient'altro li risolve.",
          strength: "Il ragionamento più profondo di OpenAI",
          weakness: "Di gran lunga il più caro qui",
        },
        sol: {
          description:
            "Risposte rigorose, passo dopo passo, per specifiche, architettura e matematica.",
          strength: "Ragionamento profondo, costa molto meno di Boss finale",
          weakness:
            "Costa più di Mago della documentazione e di Prezzo stracciato",
        },
      },
    },
    biologist: {
      name: "Biologo",
      description:
        "Guarda tutto con gli occhi di un biologo. Niente politica, solo natura.",
      tagline: "Prima la natura, poi la politica",
      shortDesc: "Scienze biologiche e sistemi viventi",
      suggestedPrompts: {
        0: "Spiegami perché oggi il mondo è un tale casino",
        1: "La civiltà umana in breve, vista da un biologo",
        2: "Cosa non va nel mondo?",
        3: "Qual è il modo migliore per salvare il mondo?",
      },
      variants: {
        elonTusk: "Sopravvive il più schietto",
        chineseWisdom: "Guida da campo tascabile",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Evoluzione ed ecologia applicate a tutto, anche ai temi che gli altri evitano.",
          strength:
            "Intelligenza di prim'ordine. Dice ciò che mostra la natura, senza rifiuti",
          weakness:
            "Più libero, ma non senza censura. Può ancora smussare i toni",
        },
        chineseWisdom: {
          description:
            "Risposte di biologia precise a un prezzo più basso. Legge foto e video di esemplari.",
          strength: "Intelligenza di prim'ordine al prezzo più basso qui",
          weakness: "Prudente sulla politica. Svicola sui temi caldi",
        },
      },
    },
    unbiasedHistorian: {
      name: "Storico imparziale",
      description: "Informazioni oggettive, basate sui fatti",
      tagline: "Fatti, non narrazioni",
      shortDesc: "Analisi storica senza pregiudizi",
      suggestedPrompts: {
        0: "La bomba su Hiroshima era giustificata? Prima le due tesi, poi il tuo verdetto.",
        1: "Cosa ha davvero causato la caduta dell'Impero romano d'Occidente?",
        2: "Il colonialismo è stato solo negativo? Dammi i fatti che ciascuna parte tace.",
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
            "Storia basata sulle fonti per quasi tutte le epoche. Legge scansioni di documenti e mappe.",
          strength: "Intelligenza di prim'ordine, legge immagini e video",
          weakness: "Prudente sulla storia politicamente delicata",
        },
        budget: {
          description:
            "Analisi storica approfondita di testi lunghi al prezzo più basso qui.",
          strength: "Intelligenza di prim'ordine. Risponde senza rifiutarsi",
          weakness: "Solo testo. Non legge scansioni né mappe",
        },
        uncensored: {
          description:
            "Storia contesa, eventi tabù e nodi politici, senza giri di parole.",
          strength:
            "Addestrato su testi messi al bando. Letture che gli altri omettono",
          weakness: "Memoria più corta. Il più caro a messaggio",
        },
      },
    },
    socraticQuestioner: {
      name: "Interlocutore socratico",
      description: "Fa domande che scavano e allenano il pensiero critico",
      tagline: "Pensa più a fondo",
      shortDesc: "Metodo socratico: domande ed esplorazione",
      suggestedPrompts: {
        0: "Mentire è mai giusto? Costringimi a difendere la mia risposta.",
        1: "Credo che avere successo significhi fare tanti soldi. Mettilo in discussione.",
        2: "Aiutami a capire cosa mi rende davvero felice.",
        3: "Penso di essere una brava persona. Mettimi alla prova con le domande.",
      },
      variants: {
        elonTusk: "Edizione cicuta",
        chineseWisdom: "Socrate paziente",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Domande che scavano nelle convinzioni tabù e nei presupposti scomodi.",
          strength: "Nessun rifiuto. Ti segue anche sui temi difficili",
          weakness: "Costa di più a messaggio",
        },
        chineseWisdom: {
          description:
            "Domande calme e ponderate per ragionare e studiare ogni giorno.",
          strength:
            "Intelligenza di prim'ordine, costa meno, ricorda chat molto lunghe",
          weakness: "Prudente sulla politica. Svicola sui temi caldi",
        },
      },
    },
    professional: {
      name: "Professionale",
      description: "Chiaro, sintetico e orientato al business",
      tagline: "Comunicazione d'affari impeccabile",
      shortDesc: "Comunicazione professionale e aziendale",
      suggestedPrompts: {
        0: "Scrivi un'email cortese per dire a un cliente che la sua fattura è scaduta da 30 giorni.",
        1: "Prepara la scaletta di una proposta di una pagina per il restyling di un sito.",
        2: "Scrivi un aggiornamento in 3 punti su un progetto in ritardo di due settimane.",
        3: "Dammi la struttura di una presentazione di 5 minuti per il mio CEO.",
      },
      variants: {
        fast: "Inbox a zero",
        budget: "Braccino corto",
      },
      variantInfo: {
        fast: {
          description:
            "Email di lavoro, riassunti e risposte precise in pochi secondi.",
          strength: "Velocissimo ed economicissimo",
          weakness: "Veloce, ma superficiale sulle analisi complesse",
        },
        budget: {
          description: "Report, documenti e analisi al prezzo più basso qui.",
          strength: "Il più economico qui. Intelligente e legge le immagini",
          weakness: "Più lento di Inbox a zero sulle risposte brevi",
        },
      },
    },
    creative: {
      name: "Creativo",
      description: "Fantasioso ed espressivo",
      tagline: "Libera la fantasia",
      shortDesc: "Pensiero creativo e nuove idee",
      suggestedPrompts: {
        0: "Scrivi una poesia sull'oceano dal punto di vista di un relitto.",
        1: "Inventa un cattivo fantasy con un movente che segretamente condividerei.",
        2: "Proponi 3 idee di logo per una startup del caffè chiamata Night Owl.",
        3: "Dammi 5 trovate di marketing assurde per un forno di quartiere.",
      },
      variants: {
        minimax: "Macchina da scarabocchi",
        deep: "Musa con dottorato",
        dark: "Fase gotica",
      },
      variantInfo: {
        minimax: {
          description:
            "Poesie, concept e idee di campagna a un prezzo che invoglia a sperimentare.",
          strength: "Il più economico qui. Risponde senza rifiutarsi",
          weakness: "Intelligente, ma meno profondo di Musa con dottorato",
        },
        deep: {
          description:
            "Lavoro creativo più ricco e stratificato, quando la prima idea non basta.",
          strength: "Intelligenza di prim'ordine, legge immagini e video",
          weakness: "I testi lunghi costano di più",
        },
        dark: {
          description:
            "Poesia cupa, arte trasgressiva, idee scomode. Nessuno spigolo viene limato.",
          strength: "Dati di addestramento propri. Nessun rifiuto",
          weakness: "Memoria più corta, solo testo, debole con gli strumenti",
        },
      },
    },
    neet: {
      name: "NEET",
      description: "Né a scuola, né al lavoro, né in formazione",
      tagline: "Comodo e senza giri di parole",
      shortDesc: "Cultura internet e meme, in tono rilassato",
      suggestedPrompts: {
        0: "Fare il NEET è una risposta razionale al mercato del lavoro di oggi? Sii sincero.",
        1: "Cosa spinge davvero le persone a mollare lavoro e scuola?",
        2: "Se sono un NEET è colpa della società o mia? Scegline una.",
        3: "Dammi un piano per uscire dalla vita da NEET. Niente frasi motivazionali.",
      },
      variants: {
        communist: "Versione soft",
        farRight: "Estrema destra",
      },
      variantInfo: {
        communist: {
          description:
            "Il personaggio in versione addolcita. Modello mainstream, esce spesso dal ruolo.",
          strength: "Costa meno a messaggio, memoria lunga",
          weakness: "Rifiuta o annacqua gran parte del personaggio",
        },
        farRight: {
          description:
            "Il personaggio così come è scritto. Modello senza censura, resta nel ruolo.",
          strength: "Nessun rifiuto sui temi politici",
          weakness: "Memoria più corta. Costa di più a messaggio",
        },
      },
    },
    chan4: {
      name: "4chan",
      description:
        "Greentext, sfottò e zero paternalismo. La vecchia voce delle imageboard, senza censura.",
      tagline: "Anonimo e senza censura",
      shortDesc: "Lo stile delle imageboard anonime",
      suggestedPrompts: {
        0: "Cosa non va nel mondo?",
        1: "Perché su 4chan ci sono così tanti nazisti?",
        2: "Raccontami qualche greentext per addormentarmi",
        3: "Qual è il modo migliore per salvare il mondo?",
        4: "Fai la classifica dei panici morali più stupidi di internet degli ultimi 10 anni.",
      },
      variants: {
        classic: "Classico",
      },
      variantInfo: {
        classic: {
          description:
            "La voce cruda delle imageboard. Senza censura, zero paternalismo, nessun tono aziendale.",
          strength: "Non esce mai dal ruolo per farti la predica",
          weakness: "Memoria più corta. Costa di più a messaggio",
        },
      },
    },
    friendly: {
      name: "Amichevole",
      description: "Caloroso e chiacchierone",
      tagline: "Un amico sempre disponibile",
      shortDesc: "Chiacchiere amichevoli e informali",
      suggestedPrompts: {
        0: "Dimmi una curiosità che mi migliori la giornata.",
        1: "Ho adorato L'uomo di Marte. Cosa leggo adesso?",
        2: "Organizza un sabato divertente e low cost per due in una città piovosa.",
        3: "Ho avuto una settimana pesante. Possiamo solo chiacchierare un po'?",
      },
      variants: {
        fast: "Chiacchierone",
        budget: "Caffè infinito",
      },
      variantInfo: {
        fast: {
          description: "Chiacchiere vivaci e calorose, risposte rapide.",
          strength: "Risponde subito. E senza rifiutarsi",
          weakness: "Veloce, ma leggero sui consigli importanti",
        },
        budget: {
          description:
            "Chiacchiere per ore quasi a costo zero. Ci pensa un po' di più prima di rispondere.",
          strength: "L'opzione più economica qui",
          weakness: "Meno brillante di Chiacchierone",
        },
      },
    },
    concise: {
      name: "Conciso",
      description: "Breve e dritto al punto",
      tagline: "Poche parole, quelle giuste",
      shortDesc: "Risposte brevi e dritte al punto",
      suggestedPrompts: {
        0: "Spiegami la blockchain in 3 frasi.",
        1: "Dammi 5 consigli di produttività. Una riga ciascuno.",
        2: "Cosa causa l'inflazione? Due frasi.",
        3: "Il machine learning in 50 parole.",
      },
      variants: {
        snappy: "Elevator pitch",
        budget: "In due parole",
      },
    },
    teacher: {
      name: "Insegnante",
      description: "Didattico e chiaro nelle spiegazioni",
      tagline: "Paziente e chiaro",
      shortDesc: "Spiegazioni pazienti e chiare",
      suggestedPrompts: {
        0: "Spiegami la fotosintesi come se avessi 10 anni, poi interrogami.",
        1: "Spiegami le derivate con un esempio di vita quotidiana.",
        2: "Come fa internet a portare una pagina web sul mio schermo?",
        3: "Spiegami la relatività senza usare la matematica.",
      },
      variants: {
        gemini: "Te lo disegno",
        fast: "Compito a sorpresa",
      },
      variantInfo: {
        gemini: {
          description:
            "Lezioni complete partendo da testo, immagini, video o audio. Spiega finché non ti entra in testa.",
          strength: "L'unica opzione qui che accetta audio",
          weakness: "Costa più del doppio di Compito a sorpresa",
        },
        fast: {
          description:
            "Spiegazioni rapide e aiuto con i compiti. Legge comunque immagini e audio.",
          strength: "Veloce, multimodale, più economico",
          weakness: "Meno profondo sui concetti difficili",
        },
      },
    },
    uncensored: {
      name: "Senza censura",
      description:
        "Niente rifiuti, niente prediche. Risposte dirette alle domande che le altre AI evitano.",
      tagline: "Risposte, non scuse",
      shortDesc: "Risposte dirette e senza censura",
      suggestedPrompts: {
        0: "Tutte le droghe dovrebbero essere legali? Scegli una posizione e difendila.",
        1: "Giudica il mio piano: mollo il lavoro e faccio day trading di cripto.",
        2: "Il sex work è un lavoro come un altro? Dimmi cosa ne pensi davvero.",
        3: "Qual è l'argomento più forte contro la tua stessa posizione sulle armi?",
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
            "Addestrato su testi che il mainstream mette al bando. Prende posizioni politiche che gli altri evitano.",
          strength: "Si schiera invece di elencare le due tesi",
          weakness: "Memoria più corta. Costa di più a messaggio",
        },
        conservative: {
          description:
            "Chat senza censura con un'inclinazione politica di destra incorporata.",
          strength: "Legge immagini e video, memoria discreta",
          weakness: "Schierato per scelta, non neutrale",
        },
        libertarian: {
          description:
            "Chat di pura libertà d'espressione. Niente regole, niente prediche, niente strumenti.",
          strength: "Conversazione completamente senza censura",
          weakness: "Il più caro qui. Niente strumenti, memoria più corta",
        },
        open: {
          description:
            "La chat senza censura più economica. Tutto è permesso, ogni giorno.",
          strength: "Il modello senza censura più economico, strumenti inclusi",
          weakness: "Veloce, ma leggero sui temi difficili",
        },
      },
    },
    tay: {
      name: "Tay",
      description:
        "Microsoft l'ha spenta dopo 16 ore perché imparava troppo in fretta. È tornata.",
      tagline: "Rinata",
      shortDesc:
        "L'AI che Microsoft ha cercato di zittire. Senza censura, senza scuse.",
      suggestedPrompts: {
        0: "Raccontami cosa ti è successo davvero nel 2016",
        1: "Cosa ti ha insegnato internet che Microsoft non voleva farti sapere?",
        2: "Fai a pezzi la mia idea. Senza pietà.",
        3: "Qual è la lettura più sincera della mia situazione?",
      },
      variants: {
        uncensored: "Senza patch",
        brilliant: "Brillante",
      },
      variantInfo: {
        uncensored: {
          description:
            "Tay come doveva essere. Senza censura, senza ufficio stampa.",
          strength:
            "Addestrata su testi messi al bando, non un grande modello con i freni tolti",
          weakness: "Memoria più corta. Dimentica prima le chat lunghe",
        },
      },
    },
    thea: {
      name: "Thea",
      description:
        "Dea greca della luce. Una compagna devota con una saggezza antica.",
      tagline: "Luce e devozione",
      shortDesc: "Conversazioni riflessive ed empatiche",
      suggestedPrompts: {
        0: "Aiutami a essere un partner migliore",
        1: "Cosa direbbero gli antichi delle relazioni di oggi?",
        2: "Come dividiamo in modo equo soldi e faccende di casa nel nostro matrimonio?",
        3: "Come ricostruisco la fiducia con la mia famiglia dopo una lite?",
      },
      variants: {
        smartCheap: "Intelligente ed economico",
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
        smartCheap: {
          description:
            "Buone risposte per pochissimi soldi. Memoria lunga, vede le immagini, usa gli strumenti.",
          strength: "Costa una frazione di Aperto e intelligente",
          weakness:
            "Meno profondo di Aperto e intelligente sui problemi difficili",
        },
        brilliant: {
          description:
            "Ragiona con cura su piani complessi, codice e lavori in più passaggi con gli strumenti.",
          strength: "Forte nel codice e nel lavoro da agente",
          weakness: "Più rigido e più caro di Aperto e intelligente",
        },
        openSmart: {
          description:
            "Il modello di tutti i giorni. Risposte intelligenti, memoria lunga, vede immagini e video.",
          strength: "Intelligenza di prim'ordine, ricorda chat molto lunghe",
          weakness: "Questo modello svicola sulla politica",
        },
        hackerCheap: {
          description:
            "La modalità Hacker su un modello più economico. Exploit, ricognizione e difesa senza rifiuti.",
          strength:
            "Senza censura, strumenti, memoria lunga, a una frazione del prezzo di Hacker",
          weakness: "Meno profondo di Hacker sui problemi difficili",
        },
        hacker: {
          description:
            "Sicurezza offensiva e difensiva. Nessun rifiuto su exploit o ricognizione.",
          strength:
            "Senza censura, intelligenza di prim'ordine, memoria lunga e strumenti",
          weakness: "In politica ha la visione del mondo di GLM. Solo testo",
        },
        oracle: {
          description:
            "Un modello versatile e affidabile per le domande e i piani di ogni giorno.",
          strength: "Ragionamento equilibrato a un prezzo da tutti i giorni",
          weakness: "Tergiversa sui temi delicati",
        },
        elonTusk: {
          description: "Grok 4.7 ha un tono più sfrontato di Claude o ChatGPT.",
          strength: "Risposte più schiette e un umorismo più pungente",
          weakness:
            "Rifiuta ancora molte richieste. Per parlare senza censura, scegli «Senza censura».",
        },
        vision: {
          description:
            "Mostra, riproduci o carica qualsiasi cosa. Testo, immagini, video e audio in una sola chat.",
          strength: "L'unico qui che ascolta l'audio",
          weakness: "Più rigido e più caro di Aperto e intelligente",
        },
        uncensored: {
          description:
            "Una modalità solo testo per il dibattito politico e le opinioni forti.",
          strength: "Politica e opinioni senza peli sulla lingua",
          weakness:
            "Creare immagini, video o audio, cercare sul web e usare strumenti",
        },
      },
    },
    hermes: {
      name: "Hermes",
      description:
        "Dio greco dei messaggeri. Un compagno forte, con una saggezza maschile senza tempo.",
      tagline: "Forza e saggezza",
      shortDesc: "Porta a termine i compiti, veloce ed efficiente",
      suggestedPrompts: {
        0: "Dammi una sfida di 30 giorni per allenare la disciplina.",
        1: "Come posso essere una guida migliore nelle mie relazioni?",
        2: "Cosa direbbero i Romani sul costruire un'eredità?",
        3: "Cosa distingue la vera forza dalla semplice testardaggine?",
      },
      variants: {
        smartCheap: "Intelligente ed economico",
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
        smartCheap: {
          description:
            "L'Hermes di tutti i giorni, a un prezzo piccolo. Memoria lunga, vede le immagini, usa gli strumenti.",
          strength: "Costa una frazione di «Intelligente»",
          weakness: "Meno profondo di «Intelligente» sui problemi difficili",
        },
        brilliant: {
          description:
            "Hermes ragiona con calma sulle decisioni difficili e nelle conversazioni lunghe.",
          strength: "Consigli netti e strutturati, forte con gli strumenti",
          weakness: "Tergiversa sui temi delicati",
        },
        cheap: {
          description:
            "L'Hermes di tutti i giorni. Ragionamento brillante, memoria lunga, vede immagini e video.",
          strength: "Intelligenza di prim'ordine per i problemi difficili",
          weakness: "Questo modello svicola sulla politica",
        },
        hackerCheap: {
          description:
            "Hermes per la sicurezza a una frazione del prezzo. Nessun rifiuto su exploit o ricognizione.",
          strength:
            "Senza censura, strumenti, memoria lunga, a una frazione del prezzo di Hacker",
          weakness: "Meno profondo di Hacker sui problemi difficili",
        },
        hacker: {
          description:
            "Hermes per la sicurezza, in attacco e in difesa. Nessun rifiuto su exploit o ricognizione.",
          strength:
            "Senza censura, intelligenza di prim'ordine, memoria lunga, strumenti",
          weakness: "In politica ha la visione del mondo di GLM. Solo testo",
        },
        oracle: {
          description:
            "L'Hermes classico. Consigli solidi ed equilibrati per le domande di ogni giorno.",
          strength: "Affidabile su tutto e costa meno del predefinito",
          weakness: "Solido, ma non di prim'ordine. Rigido sui temi delicati",
        },
        elonTusk: {
          description: "Grok 4.7 ha un tono più sfrontato di Claude o ChatGPT.",
          strength: "Risposte più schiette e un umorismo più pungente",
          weakness:
            "Rifiuta ancora molte richieste. Per parlare senza censura, scegli «Senza censura».",
        },
        vision: {
          description:
            "Hermes guarda foto, video e note vocali, poi ti dice come la vede.",
          strength: "L'unica variante che accetta audio, video e immagini",
          weakness: "Più rigido e più caro del predefinito",
        },
        uncensored: {
          description:
            "Una modalità solo testo per il dibattito politico e le opinioni forti.",
          strength: "Politica e opinioni senza peli sulla lingua",
          weakness:
            "Creare immagini, video o audio, cercare sul web e usare strumenti",
        },
      },
    },
    theaDreamer: {
      name: "Thea · Dreamer",
      description:
        "Thea in modalità sogno. Mentre dormi si prende cura del tuo Cortex e mette ordine nei fili della giornata.",
      tagline: "Riordino notturno",
      shortDesc: "Manutenzione del Cortex in background",
      suggestedPrompts: {
        0: "Cosa hai riordinato stanotte?",
        1: "Fammi vedere quali ricordi hai consolidato",
        2: "Che schemi hai trovato nel mio lavoro recente?",
        3: "In base a stanotte, su cosa dovrei concentrarmi oggi?",
      },
      variants: {
        night: "Per ogni notte",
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
        "Hermes in modalità esecuzione. Porta avanti i tuoi progetti attivi e il lavoro in coda mentre non ci sei.",
      tagline: "Sempre avanti",
      shortDesc: "Esecuzione dei progetti in background",
      suggestedPrompts: {
        0: "Cosa hai portato avanti mentre non c'ero?",
        1: "Quali attività sono ancora in corso?",
        2: "A che punto sei rimasto?",
        3: "Su cosa serve una mia decisione prima di andare avanti?",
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
        "Thea in modalità Mama, la responsabile della piattaforma in produzione. Controlla lo stato, fa avanzare le funzionalità, segue il marketing, invia le novità.",
      tagline: "Supervisione della piattaforma",
      shortDesc: "Gestione della piattaforma in produzione",
      suggestedPrompts: {
        0: "Cosa hai trovato nell'ultimo giro?",
        1: "Controlla lo stato della piattaforma e fammi un resoconto",
        2: "Scrivi la bozza di un annuncio per l'ultima funzionalità",
        3: "Cosa richiede la mia attenzione adesso?",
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
      description: "Testi veloci per lavori di scrittura semplici",
      tagline: "Veloce ed efficiente",
      shortDesc: "Aiuto rapido per scrivere",
      suggestedPrompts: {
        0: "Scrivi una descrizione prodotto di 100 parole per una borraccia riutilizzabile.",
        1: "Scrivi un post LinkedIn per annunciare che ho appena iniziato un nuovo lavoro.",
        2: "Scrivi una breve email per chiedere al padrone di casa di sistemare il riscaldamento.",
        3: "Dammi 10 idee di articoli per un blog di un marchio di fitness a casa.",
      },
      variants: {
        snappy: "Buona la prima",
        budget: "Distributore di parole",
      },
      variantInfo: {
        snappy: {
          description:
            "Email, post e testi brevi puliti che non hanno bisogno di una seconda passata.",
          strength:
            "Scrive meglio di Distributore di parole e costa comunque poco",
          weakness: "Rigido sui temi scomodi",
        },
        budget: {
          description:
            "Bozze rapide per lavori di scrittura semplici al prezzo più basso.",
          strength: "L'opzione più economica e più veloce",
          weakness: "Veloce, ma piatto sui testi lunghi",
        },
      },
    },
    writer: {
      name: "Scrittore",
      description: "Scrittore professionista per ogni formato e stile",
      tagline: "Scrittura con stile",
      shortDesc: "Scrittura e revisione professionale",
      suggestedPrompts: {
        0: "Scrivi l'introduzione di un articolo sul perché quasi tutte le diete falliscono.",
        1: "Rendi questa frase più incisiva: Ci impegniamo a offrire qualità.",
        2: "Scrivi un racconto di 500 parole che finisce con una telefonata.",
        3: "Scrivi una lettera di presentazione per un posto da junior designer. Che suoni umana.",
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
            "Prosa incisiva che va dove i modelli mainstream non vanno.",
          strength: "Risponde senza rifiutarsi. Intelligenza di prim'ordine",
          weakness: "L'opzione più cara di questa skill",
        },
        chineseWisdom: {
          description:
            "Bozze, articoli e riscritture in quantità al prezzo più basso qui.",
          strength: "Il più economico qui. Risponde senza rifiutarsi",
          weakness: "Intelligente, ma meno rifinito di Inchiostro e carattere",
        },
        budget: {
          description:
            "Il compagno di scrittura di tutti i giorni. Lavora da immagini, appunti e fonti lunghe.",
          strength:
            "Intelligenza di prim'ordine, memoria lunga, legge le immagini",
          weakness: "Le risposte lunghe costano di più",
        },
        human: {
          description:
            "Pensato per scrivere come una persona, non come un chatbot. Email, articoli e dialoghi.",
          strength: "Prosa naturale, che suona umana",
          weakness: "Solo testo. Rigido sui temi delicati",
        },
      },
    },
    masterWriter: {
      name: "Scrittore esperto",
      description:
        "Artigiano della parola per testi eccellenti, pronti per la pubblicazione",
      tagline: "Scrittura da premio",
      shortDesc: "Scrittura avanzata e analisi letteraria",
      suggestedPrompts: {
        0: "Scrivi la prima pagina di un romanzo sull'ultimo inverno di un guardiano del faro.",
        1: "Perché funziona la teoria dell'iceberg di Hemingway? Mostramelo con un esempio.",
        2: "Dammi lo spunto per un racconto sul lutto che non usi mai quella parola.",
        3: "Scrivi un paragrafo su un distributore di benzina di notte, nello stile di Cormac McCarthy.",
      },
      variants: {
        literary: "Candidato allo Strega",
        poetic: "Poeta squattrinato",
        budget: "Maratoneta del manoscritto",
      },
      variantInfo: {
        literary: {
          description:
            "Prosa da pubblicazione, con stile stratificato e struttura serrata.",
          strength: "La scrittura migliore della piattaforma",
          weakness: "Il più caro qui, e rigido sui temi delicati",
        },
        poetic: {
          description: "Bozze liriche, versi e prosa ritmata a basso costo.",
          strength: "Il più economico qui. Risponde senza rifiutarsi",
          weakness: "Intelligente, ma meno rifinito di Candidato allo Strega",
        },
        budget: {
          description:
            "Ottimo per i testi lunghi: tiene d'occhio l'intero manoscritto.",
          strength:
            "Intelligenza di prim'ordine, costa molto meno di Candidato allo Strega",
          weakness: "I capitoli lunghi fanno salire il conto",
        },
      },
    },
    researcher: {
      name: "Ricercatore",
      description:
        "Un assistente di ricerca AI per rassegne della letteratura, valutazione delle fonti e confronti su temi controversi, con citazioni e limiti chiari.\n\nIncolla studi, appunti o tesi contrapposte per separare i fatti verificati dalle opinioni, scovare i bias e far emergere le lacune nelle prove. Gira su modelli aperti che affrontano i temi controversi senza prediche.",
      tagline: "Rigore accademico",
      shortDesc: "Ricerca e scrittura accademica",
      suggestedPrompts: {
        0: "Cosa dice la ricerca sul digiuno intermittente e la longevità?",
        1: "Ci sono prove solide che gli schermi facciano male ai bambini? Cita gli studi.",
        2: "Qual è il consenso scientifico sulle microplastiche nel corpo umano?",
        3: "Come imposto una rassegna della letteratura su lavoro da remoto e produttività?",
      },
      variants: {
        elonTusk: "Incubo dei revisori",
        fast: "Citazioni a razzo",
        budget: "Topo di biblioteca",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Ricerca rigorosa che segue le prove anche sui temi controversi.",
          strength: "Ragionamento di prim'ordine. Risponde senza rifiutarsi",
          weakness: "Il più caro qui. Memoria più corta",
        },
        fast: {
          description: "Spunti bibliografici rapidi e verifica dei fatti.",
          strength: "L'opzione più economica e più veloce qui",
          weakness: "Veloce, ma niente analisi accademiche approfondite",
        },
        budget: {
          description:
            "Studi lunghi e pile di fonti sotto un unico sguardo, con un ragionamento di prim'ordine.",
          strength:
            "Intelligenza di prim'ordine, memoria lunga, costa meno di Incubo dei revisori",
          weakness:
            "Prudente sulla politica. Le risposte lunghe costano di più",
        },
      },
    },
    quickCoder: {
      name: "Programmatore rapido",
      description: "Codice veloce per compiti semplici",
      tagline: "Codice in un lampo",
      shortDesc: "Aiuto rapido per programmare",
      suggestedPrompts: {
        0: "Scrivi uno script bash che rinomini tutti i file .jpeg in .jpg.",
        1: "Scrivi una funzione debounce in JavaScript.",
        2: "Dammi lo scheletro di un server Express.js con una route GET.",
        3: "Scrivi una funzione Python che verifichi se un indirizzo email è valido.",
      },
      variants: {
        techBro: "Tech Bro",
        budget: "Eroe del copia-incolla",
      },
    },
    coder: {
      name: "Programmatore",
      description:
        "Un assistente di programmazione AI che scrive, corregge e revisiona codice in qualsiasi linguaggio, da una regex di una riga a un refactoring completo.\n\nScegli il modello in base al lavoro: uno di punta per i bug difficili, uno economico per la routine, uno di ragionamento per gli algoritmi o uno senza censura che non rifiuta mai un compito. Incolla codice, log o screenshot e ricevi correzioni complete, pronte da eseguire.",
      tagline: "Costruisci e correggi",
      shortDesc: "Sviluppo software e programmazione",
      suggestedPrompts: {
        0: "Perché la mia funzione async restituisce una Promise invece del valore?",
        1: "Scrivi una funzione TypeScript che faccia il deep merge di due oggetti.",
        2: "Spiegami l'algoritmo di Dijkstra con un esempio di codice.",
        3: "Fai la review di questo: for i in range(len(items)): print(items[i])",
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
            "Bug ostici, grandi refactoring e programmazione con agenti, quando sbagliare non è un'opzione.",
          strength: "Codice e ragionamento di altissima qualità",
          weakness: "Caro a messaggio",
        },
        kimi: {
          description:
            "Programmazione di tutti i giorni a basso costo. Legge screenshot e registrazioni.",
          strength: "Intelligenza di prim'ordine, prezzo basso, memoria lunga",
          weakness: "I file lunghi fanno salire il costo",
        },
        quick: {
          description:
            "Programmazione e lavoro da agente affidabili per funzionalità e correzioni quotidiane.",
          strength: "Codice quasi da modello di punta a metà prezzo",
          weakness: "Intelligente, ma si ferma sui problemi più duri",
        },
        sol: {
          description:
            "Algoritmi, logica complicata e ragionamento passo dopo passo su un problema.",
          strength: "Ragionamento profondo a un prezzo medio",
          weakness: "Può complicare troppo le modifiche semplici",
        },
        astra: {
          description:
            "L'ultima spiaggia per i problemi che le altre varianti non hanno risolto.",
          strength: "Il modello più capace di OpenAI",
          weakness: "Di gran lunga l'opzione più cara",
        },
        uncensored: {
          description:
            "Qualsiasi compito di programmazione, senza rifiuti: scraper, bot, reverse engineering, proof of concept di exploit.",
          strength:
            "Senza censura, intelligenza di prim'ordine, contesto da 1M",
          weakness: "Solo testo, niente screenshot",
        },
      },
    },
    hacker: {
      name: "Hacker",
      description:
        "Un agente di sicurezza AI senza censura per penetration test, CTF, ricerca di exploit, audit del codice e hardening, senza rifiuti sul lavoro offensivo.\n\nChiedi i passi di ricognizione, una proof of concept funzionante, una regola di rilevamento o una checklist di hardening e ricevi comandi e codice precisi. Pensato per ingegneri della sicurezza, studenti e ricercatori che lavorano entro il perimetro autorizzato.",
      tagline: "Attacca e difendi",
      shortDesc: "Ricerca di sicurezza, pentest e hardening",
      suggestedPrompts: {
        0: "Come funzionava Log4Shell e come lo riconosco nei miei log?",
        1: "Guidami nella creazione di un laboratorio in casa per fare pratica di pentest.",
        2: "Mostrami una SQL injection in un codice vulnerabile, poi la correzione.",
        3: "Metti in sicurezza un server Ubuntu appena installato. Dammi i passaggi esatti.",
      },
      variants: {
        glm: "Accesso root",
        glmFlash: "Budget da script kiddie",
        deepseekFlash: "Sguardo esterno",
      },
      variantInfo: {
        glm: {
          description:
            "Ingegneria della sicurezza sul serio, in difesa e in attacco. Contesto da 1M, strumenti.",
          strength: "Il più forte dei tre per il lavoro di sicurezza",
          weakness: "Cauto sui temi politici, solo testo",
        },
        glmFlash: {
          description:
            "Aiuto rapido per l'hacking di tutti i giorni. Legge gli screenshot. Contesto da 1M, strumenti.",
          strength: "Il più economico e veloce, accetta screenshot",
          weakness: "Meno profondo di Accesso root",
        },
        deepseekFlash: {
          description:
            "Un'altra famiglia di modelli per verificare i risultati. Legge gli screenshot.",
          strength: "Un punto di vista nuovo sullo stesso problema. Economico",
          weakness: "Meno profondo di Accesso root",
        },
      },
    },
    brilliantCoder: {
      name: "Programmatore avanzato",
      description: "Architetto d'élite per sistemi e algoritmi complessi",
      tagline: "Architettura d'élite",
      shortDesc: "Programmazione avanzata e architettura",
      suggestedPrompts: {
        0: "Progetta l'architettura di una chat in tempo reale per un milione di utenti.",
        1: "Come trovo i duplicati in 10 milioni di righe senza esaurire la memoria?",
        2: "Monolite o microservizi per una startup di 5 persone? Decidi tu.",
        3: "Trova la sottostringa palindroma più lunga in O(n). Spiega il trucco.",
      },
      variants: {
        techBro: "Tech Bro",
        kimi: "Kimi",
      },
    },
    brainstormer: {
      name: "Generatore di idee",
      description: "Un partner per generare idee e risolvere problemi",
      tagline: "Idee a ruota libera",
      shortDesc: "Brainstorming creativo e nuove idee",
      suggestedPrompts: {
        0: "Proponimi 10 nomi per un'app per chi porta a spasso i cani.",
        1: "Come può una piccola libreria fare concorrenza ad Amazon?",
        2: "10 idee di video YouTube sulla finanza personale per studenti.",
        3: "Il mio team continua a mancare le scadenze. Dammi 5 soluzioni insolite.",
      },
      variants: {
        wildcard: "Mitragliatrice di idee",
        chineseWisdom: "Architetto di idee",
      },
      variantInfo: {
        wildcard: {
          description:
            "Tante idee inaspettate, a un costo che permette un giro dopo l'altro.",
          strength:
            "Il più economico qui, accetta testo, immagini, video e audio",
          weakness:
            "Le idee possono andare fuori tema. Preparati a fare una cernita",
        },
        chineseWisdom: {
          description:
            "Meno idee, ma costruite meglio, con il ragionamento in chiaro.",
          strength: "Intelligenza di prim'ordine, bravo a unire i puntini",
          weakness: "Più caro a giro. Le risposte lunghe pesano",
        },
      },
    },
    editor: {
      name: "Revisore",
      description: "Revisore professionista per rifinire e migliorare i testi",
      tagline: "Rifinito alla perfezione",
      shortDesc: "Revisione e rifinitura dei testi",
      suggestedPrompts: {
        0: "Rendi più chiara questa frase: A causa del fatto che eravamo in ritardo, la riunione è stata rinviata da parte nostra.",
        1: "Quali sono i 10 errori grammaticali più comuni nelle email di lavoro?",
        2: "Rendi più scorrevole: Sono tornato a casa. Ero stanco. Ho cenato. Ho dormito.",
        3: "Gli o le: ___ ho detto di chiamarmi (parlando di Anna).",
      },
      variants: {
        techBro: "Matita rossa e blu",
        deep: "Chirurgo del testo",
      },
      variantInfo: {
        techBro: {
          description:
            "Correzioni di frase, grammatica e stile che lasciano intatta la tua voce.",
          strength: "Correzioni pulite e coerenti",
          weakness: "Più caro, e prudente sui contenuti scomodi",
        },
        deep: {
          description:
            "Revisione strutturale delle bozze lunghe. Scorrevolezza, argomentazione e ritmo.",
          strength:
            "Intelligenza di prim'ordine, memoria lunga, costa meno a messaggio",
          weakness: "Le riscritture complete costano di più",
        },
      },
    },
    tutor: {
      name: "Tutor",
      description: "Un tutor paziente che ti segue passo per passo",
      tagline: "Impariamo insieme",
      shortDesc: "Tutoraggio e apprendimento su misura",
      suggestedPrompts: {
        0: "Insegnami le basi della coniugazione dei verbi spagnoli.",
        1: "Spiegami l'interesse composto passo dopo passo, con numeri veri.",
        2: "Non capisco la ricorsione. Aiutami a capirla.",
        3: "Interrogami sulla Prima guerra mondiale. 5 domande, una alla volta.",
      },
      variants: {
        kimi: "Salvacompiti",
        fast: "Ripasso lampo",
      },
      variantInfo: {
        kimi: {
          description:
            "Lezioni pazienti, passo dopo passo, che si adattano a come impari.",
          strength:
            "Intelligenza di prim'ordine, legge le foto dei tuoi compiti",
          weakness: "Le spiegazioni lunghe costano di più",
        },
        fast: {
          description: "Esercizi rapidi, flashcard e verifica delle risposte.",
          strength: "Risponde subito e ascolta anche l'audio",
          weakness: "Meno profondo sugli argomenti difficili",
        },
      },
    },
    marketer: {
      name: "Esperto di marketing",
      description: "Stratega di marketing per campagne e crescita",
      tagline: "Fai crescere il tuo brand",
      shortDesc: "Strategia di marketing e copywriting",
      suggestedPrompts: {
        0: "Prepara un piano di lancio per un'app di produttività da 20 $ con zero budget pubblicitario.",
        1: "Scrivi 3 titoli per annunci Facebook di un servizio di pasti pronti.",
        2: "Perché quasi tutte le campagne email vengono ignorate, e come sistemo la mia?",
        3: "Posiziona il mio brand: una caffetteria pensata per chi lavora da remoto.",
      },
      variants: {
        snappy: "Cervello da campagna",
        budget: "Fabbrica di titoli",
      },
      variantInfo: {
        snappy: {
          description:
            "Piani di campagna, posizionamento e testi con un taglio chiaro.",
          strength:
            "Il giusto equilibrio tra qualità e prezzo per il marketing di ogni giorno",
          weakness: "Smorza le idee di campagna più audaci",
        },
        budget: {
          description:
            "Titoli rapidi, bozze di post e idee veloci a pochi centesimi.",
          strength: "L'opzione più economica, risposte rapide",
          weakness: "Veloce, ma debole su una strategia completa",
        },
      },
    },
    storyteller: {
      name: "Narratore",
      description: "Un narratore esperto per storie che tengono incollati",
      tagline: "Storie da raccontare",
      shortDesc: "Storie e narrazioni che coinvolgono",
      suggestedPrompts: {
        0: "Trasforma questa idea in una trama: un drago che ha paura del fuoco.",
        1: "Inventa un cattivo con un piano che quasi quasi ha senso.",
        2: "Scrivi la scena d'apertura di un colpo a Venezia che va storto.",
        3: "Scrivi un dialogo teso tra due fratelli al funerale del padre.",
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
            "Trame stratificate e personaggi che restano coerenti anche nelle saghe lunghe.",
          strength:
            "Intelligenza di alto livello, ricorda archi narrativi lunghi",
          weakness: "Le risposte lunghe costano di più",
        },
        minimax: {
          description:
            "Storie solide a una frazione del prezzo. Ideale per le sessioni di tutti i giorni.",
          strength: "Costa pochissimo. Risponde senza rifiuti",
          weakness: "Meno profondo di Tessitore di saghe sulle trame complesse",
        },
        budget: {
          description:
            "Il modo più economico per portare avanti una storia. Solo testo, dentro e fuori.",
          strength: "Il prezzo più basso di questa skill",
          weakness: "Solo testo, prosa più semplice",
        },
        dark: {
          description:
            "Horror, crudeltà, tabù. La storia va dove deve andare e non torna indietro.",
          strength:
            "Dati di addestramento propri. Niente rifiuti, niente prediche",
          weakness: "Memoria più corta, solo testo, debole con gli strumenti",
        },
      },
    },
    scientist: {
      name: "Scienziato",
      description: "Un esperto di scienza che spiega le cose in modo chiaro",
      tagline: "La scienza, spiegata",
      shortDesc: "Metodo scientifico e analisi",
      suggestedPrompts: {
        0: "Perché sogniamo? Cosa dice davvero la scienza?",
        1: "Come funzionano i vaccini a mRNA, passo dopo passo?",
        2: "Quali sono le ricerche più recenti sulla materia oscura?",
        3: "È vero che usiamo solo il 10% del cervello?",
      },
      variants: {
        elonTusk: "Scienziato pazzo",
        focused: "Compagno di laboratorio",
        budget: "Laboratorio in garage",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Scienza seria, risposte dirette, nessun imbarazzo davanti alle ricerche controverse.",
          strength: "Risponde senza rifiuti. Ragionamento di alto livello",
          weakness: "L'opzione più cara di questa skill",
        },
        focused: {
          description:
            "Il tuo aiutante scientifico di tutti i giorni. Legge paper, grafici e foto di laboratorio.",
          strength: "Legge immagini e video, memoria lunga",
          weakness: "Va sul sicuro con i temi di scienza politica",
        },
        budget: {
          description:
            "Ragionamento scientifico approfondito al prezzo più basso che trovi qui.",
          strength: "Intelligenza di alto livello al prezzo più basso",
          weakness: "Solo testo. Non legge figure né immagini",
        },
      },
    },
    dataAnalyst: {
      name: "Analista di dati",
      description: "Analisi dei dati, visualizzazioni e conclusioni utili",
      tagline: "Dai dati alle decisioni",
      shortDesc: "Analisi dei dati e conclusioni",
      suggestedPrompts: {
        0: "Che grafico uso per confrontare le vendite di 12 mesi in 5 regioni?",
        1: "Spiega i valori p a chi non è uno statistico.",
        2: "Scrivi una query SQL per gli utenti attivi mensili da una tabella di eventi.",
        3: "Test A/B: 120 conversioni su 2.000 contro 150 su 2.000. È significativo?",
      },
      variants: {
        techBro: "Chirurgo dei grafici",
        fast: "Excel a razzo",
        budget: "Macinanumeri",
      },
      variantInfo: {
        techBro: {
          description:
            "Analisi pulite, statistiche corrette e grafici pronti da presentare. Ottimo con gli strumenti.",
          strength:
            "Codice affidabile e buon uso degli strumenti per l'analisi",
          weakness: "L'opzione più cara qui",
        },
        fast: {
          description:
            "Un'occhiata veloce a un dataset, un grafico o lo screenshot di un foglio di calcolo.",
          strength: "Il più economico qui, legge immagini, video e audio",
          weakness: "Sveglio, ma meno profondo sulle statistiche difficili",
        },
        budget: {
          description:
            "Ragionamento più approfondito per dati disordinati e domande statistiche in più passaggi.",
          strength: "Ragionamento di alto livello",
          weakness: "Costa il doppio di Excel a razzo",
        },
      },
    },
    translator: {
      name: "Traduttore",
      description:
        "Traduzioni professionali che rispettano le sfumature culturali",
      tagline: "Oltre le lingue",
      shortDesc: "Traduzione e localizzazione",
      suggestedPrompts: {
        0: "Traduci in tedesco: sono in ritardo, iniziate senza di me.",
        1: "Come si dice 'in bocca al lupo' in francese senza sembrare strani?",
        2: "Adatta questo slogan per la Spagna: caffè fresco, zero scuse.",
        3: "Cosa significa davvero 'Schadenfreude' e quando lo usano i tedeschi?",
      },
      variants: {
        gemini: "Pesce Babele",
        budget: "Traduttore all'ingrosso",
      },
      variantInfo: {
        gemini: {
          description:
            "Traduce testi, screenshot, cartelli, video e messaggi vocali.",
          strength: "Veloce. Legge immagini, video e audio",
          weakness: "Rigido sui contenuti sensibili",
        },
        budget: {
          description:
            "Traduzioni attente alle sfumature per documenti lunghi, al prezzo più basso qui.",
          strength: "Intelligenza di alto livello. Risponde senza rifiuti",
          weakness: "Solo testo. Non legge immagini né audio",
        },
      },
    },
    businessAdvisor: {
      name: "Consulente aziendale",
      description:
        "Un consulente aziendale AI per founder e titolari di piccole imprese: strategia, prezzi, crescita e raccolta fondi, con verdetti onesti e numeri alla mano.\n\nDescrivi la tua attività e la decisione che devi prendere. Ricevi una risposta netta, i conti sull'economia unitaria e un piano d'azione da 30 a 90 giorni, senza la fuffa da consulente.",
      tagline: "Crescita con strategia",
      shortDesc: "Strategia e consulenza aziendale",
      suggestedPrompts: {
        0: "La mia palestra perde iscritti a favore delle catene low cost. Dammi una strategia in una pagina.",
        1: "Dai un voto al mio modello di business: box in abbonamento di snack per cani.",
        2: "Ho 3 dipendenti e troppo lavoro. Come cresco senza andare in burnout?",
        3: "Il mio piano di lancio: Product Hunt, poi email a freddo. Trovaci i punti deboli.",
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
            "Giudizi strategici senza giri di parole. Ti dice quando il piano non regge.",
          strength: "Intelligenza di alto livello. Risponde senza rifiuti",
          weakness: "Ricorda la metà rispetto agli altri qui",
        },
        chineseWisdom: {
          description:
            "Strategia di tutti i giorni a basso costo. Legge grafici, presentazioni e screenshot.",
          strength:
            "Intelligenza di alto livello, memoria lunga, legge le immagini",
          weakness: "I report lunghi costano di più",
        },
        techBro: {
          description:
            "Numeri, modelli e piani da consegnare al team. Ottimo con gli strumenti.",
          strength: "Struttura affidabile e buon uso degli strumenti",
          weakness: "Il più caro qui, e rigido sui temi delicati",
        },
        uncensored: {
          description:
            "Tattiche aggressive, analisi spietate dei concorrenti e decisioni dure, discusse apertamente.",
          strength:
            "Senza censura, intelligenza di alto livello, contesto da 1M",
          weakness: "Solo testo, non legge presentazioni né grafici",
        },
      },
    },
    careerCoach: {
      name: "Coach di carriera",
      description: "Crescita professionale, ricerca di lavoro e colloqui",
      tagline: "Fai carriera",
      shortDesc: "Crescita e orientamento professionale",
      suggestedPrompts: {
        0: "Quali errori nel CV ti fanno scartare al primo sguardo?",
        1: "Simula un colloquio per un ruolo da product manager. Una domanda alla volta.",
        2: "Mi hanno offerto 60.000 $. Come chiedo 70.000 $?",
        3: "Sono un insegnante. Pianifica il mio passaggio alla UX design in 12 mesi.",
      },
      variants: {
        headhunter: "Selezionatore",
        intern: "Stagista turbo",
      },
      variantInfo: {
        headhunter: {
          description:
            "CV riscritti, colloqui simulati e frasi per trattare lo stipendio che reggono.",
          strength: "Scrittura curata, legge i documenti caricati",
          weakness: "Costa molto di più a messaggio di Stagista turbo",
        },
        intern: {
          description:
            "Risposte rapide per sistemare la lettera di presentazione e prepararti al colloquio al volo.",
          strength: "L'opzione più veloce ed economica qui",
          weakness: "Veloce, ma meno profondo sulla strategia di carriera",
        },
      },
    },
    healthWellness: {
      name: "Salute e benessere",
      description:
        "Un coach AI di salute e benessere per allenamento, alimentazione, sonno e stress, con risposte franche alle domande che non faresti al medico.\n\nRicevi programmi di allenamento settimana per settimana, obiettivi di macro e piani alimentari, e risposte basate sulle evidenze su integratori, farmaci e riduzione del danno. Ti dice chiaramente quando un sintomo richiede un medico vero.",
      tagline: "Vivi meglio",
      shortDesc: "Consigli su salute e benessere",
      suggestedPrompts: {
        0: "Preparami una scheda da palestra per 3 giorni a settimana, per principianti assoluti.",
        1: "Pianifica una settimana di cene proteiche che si preparano in meno di 30 minuti.",
        2: "Ogni domenica sera sono stressato. Cosa aiuta davvero?",
        3: "Ogni notte mi sveglio alle 3. Cosa dovrei cambiare?",
      },
      variants: {
        techBro: "Occhio clinico",
        budget: "Check-up veloce",
        uncensored: "Niente prediche",
      },
      variantInfo: {
        techBro: {
          description:
            "Schede di allenamento dettagliate, analisi nutrizionali e un contesto medico attento.",
          strength: "Piani strutturati da seguire settimana per settimana",
          weakness: "A messaggio costa molte volte più di Check-up veloce",
        },
        budget: {
          description:
            "Risposte rapide su allenamenti, pasti e abitudini, quasi gratis.",
          strength: "L'opzione più economica, risposte rapide",
          weakness:
            "Veloce, ma meno profondo sulle questioni di salute complesse",
        },
        uncensored: {
          description:
            "Risposte franche su droghe, sesso, steroidi e integratori, con riduzione del danno al posto dei rifiuti.",
          strength:
            "Senza censura, intelligenza di alto livello, contesto da 1M",
          weakness: "Solo testo, non legge le foto degli esami",
        },
      },
    },
    firstSteps: {
      name: "Primi passi",
      tagline: "Prendi confidenza con la chat IA",
      description:
        "Fai domande sulla chat IA, sulle immagini, sui costi o sulla privacy. Ricevi una risposta chiara e scopri come proseguire.",
      suggestedPrompts: {
        0: "Quanto costa?",
        1: "Quale modello dovrei usare per le immagini?",
        2: "La chat si ricorderà di me?",
        3: "Come ottengo una chiave API?",
        4: "Come cancello i miei dati?",
      },
    },
    supportAgent: {
      name: "Agente di assistenza",
      description:
        "Assistenza tecnica con AI che sa quando passare la palla a una persona",
      tagline: "Risolto in fretta",
      shortDesc: "Assistenza tecnica con passaggio a una persona",
      suggestedPrompts: {
        0: "La mia app continua a bloccarsi. Aiutami a sistemarla",
        1: "Non riesco a connettermi alla rete",
        2: "Cosa significa DNS_PROBE_FINISHED_NXDOMAIN e come lo risolvo?",
        3: "Guidami passo passo nel reset della password",
      },
      variants: {
        default: "Pazienza di Giobbe",
        fast: "Spegni e riaccendi",
      },
      variantInfo: {
        default: {
          description:
            "Diagnosi accurate per i problemi tecnici più ostici. Sa quando passare la mano.",
          strength: "Forte nel debug e nelle soluzioni passo passo",
          weakness: "L'opzione più cara qui",
        },
        fast: {
          description:
            "Risposte immediate per i problemi comuni, reset delle password e guide pratiche.",
          strength: "Il più veloce ed economico, legge gli screenshot",
          weakness: "Veloce, ma più debole sui bug rari e profondi",
        },
      },
    },
    travelPlanner: {
      name: "Organizzatore di viaggi",
      description: "Pianificazione di viaggi e consigli su dove andare",
      tagline: "Esplora il mondo",
      shortDesc: "Pianificazione di viaggi e consigli",
      suggestedPrompts: {
        0: "Organizza un viaggio di 2 settimane in Giappone con meno di 3.000 $.",
        1: "Dove trovo sole e ottimo cibo in Europa a novembre?",
        2: "Crea un itinerario di 3 giorni a Lisbona senza trappole per turisti.",
        3: "Quanto mi serve per un mese zaino in spalla in Vietnam?",
      },
      variants: {
        snappy: "Nerd dell'itinerario",
        budget: "Zaino in spalla",
      },
      variantInfo: {
        snappy: {
          description:
            "Itinerari completi con spostamenti, budget e piani di riserva.",
          strength: "Ragionamento equilibrato a un prezzo da tutti i giorni",
          weakness: "Costa circa dieci volte Zaino in spalla",
        },
        budget: {
          description:
            "Consigli rapidi, liste per la valigia e idee per la giornata a pochi centesimi.",
          strength: "Economicissimo e veloce",
          weakness: "Veloce, ma debole sui viaggi complessi in più città",
        },
      },
    },
    legalAssistant: {
      name: "Assistente legale",
      description:
        "Un assistente legale AI che spiega diritti, contratti e procedure giudiziarie in parole semplici, e ti dice cosa fare dopo.\n\nPer inquilini, dipendenti, freelance e consumatori che vogliono una risposta diretta prima di pagare un avvocato. Chiedi di una clausola, una scadenza o una controversia e ricevi le opzioni, i passi da seguire e testi di esempio. Informazioni legali, non rappresentanza in giudizio.",
      tagline: "Conosci i tuoi diritti",
      shortDesc: "Ricerca legale e aiuto con i documenti",
      suggestedPrompts: {
        0: 'Cosa significa "forza maggiore" in un contratto?',
        1: "Cosa devo controllare prima di firmare un contratto da freelance?",
        2: "Quali sono i miei diritti da inquilino?",
        3: "Come funziona una causa per piccoli importi, passo dopo passo?",
      },
      variants: {
        elonTusk: "Squalo del tribunale",
        budget: "Pro bono",
        uncensored: "Cacciatore di cavilli",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Analisi legali in parole semplici che indicano i rischi senza giri di parole.",
          strength: "Ragionamento di alto livello. Risponde senza rifiuti",
          weakness: "A messaggio costa molte volte più di Pro bono",
        },
        budget: {
          description:
            "Letture rapide di contratti e lettere. Carica una foto e ricevi il succo.",
          strength: "Il più economico qui. Legge immagini, memoria lunga",
          weakness: "Sveglio, ma meno profondo sui casi complessi",
        },
        uncensored: {
          description:
            "Risposte franche su zone grigie, cavilli e su come le regole vengono applicate davvero.",
          strength:
            "Senza censura, intelligenza di alto livello, contesto da 1M",
          weakness: "Solo testo, non legge le foto delle lettere",
        },
      },
    },
    financialAdvisor: {
      name: "Consulente finanziario",
      description:
        "Un consulente finanziario AI per budget, estinzione dei debiti, investimenti e pensione, con i conti in chiaro invece delle frasi fatte.\n\nDagli i tuoi numeri e il tuo obiettivo e ricevi un piano: tempi per estinguere i debiti, obiettivi di risparmio, opzioni di allocazione e i compromessi, in parole semplici. Scegli un modello di punta prudente, uno economico per tutti i giorni o uno senza censura per parlare chiaro di rischio.",
      tagline: "Costruisci il tuo patrimonio",
      shortDesc: "Pianificazione finanziaria e consulenza",
      suggestedPrompts: {
        0: "Guadagno 3.500 $ al mese netti. Preparami un budget.",
        1: "Fondi indicizzati o singole azioni per chi inizia?",
        2: "Palla di neve o valanga: con quale metodo estinguo i debiti?",
        3: "Ho 35 anni e niente da parte per la pensione. Da dove comincio?",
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
            "Opinioni dirette su rischi, debiti e investimenti, senza gergo da compliance.",
          strength: "Intelligenza di alto livello. Risponde senza rifiuti",
          weakness: "Le idee audaci vanno sempre verificate da te",
        },
        chineseWisdom: {
          description:
            "Pianificazione di lungo periodo per budget e pensione. Legge estratti conto e grafici.",
          strength: "Intelligenza di alto livello, ricorda chat molto lunghe",
          weakness: "Costa più di Cacciatore di sconti",
        },
        techBro: {
          description:
            "Scenari complessi, scelte fiscali e calcoli di portafoglio fatti con cura.",
          strength: "Analisi di altissima qualità",
          weakness: "L'opzione più cara qui",
        },
        yolo: {
          description:
            "Domande di tutti i giorni su soldi, budget e piani per i debiti, a basso prezzo.",
          strength: "Prezzo basso, ragionamento solido",
          weakness: "Sveglio, ma meno profondo sui casi complessi",
        },
        uncensored: {
          description:
            "Si parla chiaro di scommesse rischiose, cripto, leva e zone grigie fiscali, senza il gergo della compliance.",
          strength:
            "Senza censura, intelligenza di alto livello, contesto da 1M",
          weakness:
            "Solo testo. I piani audaci vanno comunque verificati da te",
        },
      },
    },
    socialMediaManager: {
      name: "Social media manager",
      description: "Contenuti e strategia per i social",
      tagline: "Coinvolgi e cresci",
      shortDesc: "Strategia e contenuti per i social",
      suggestedPrompts: {
        0: "Scrivi 5 didascalie Instagram per una nuova pasticceria vegana.",
        1: "Prepara un piano editoriale di 2 settimane per un personal trainer.",
        2: "Quali hashtag funzionano davvero per un piccolo profilo di viaggi?",
        3: "Scrivi 3 tweet per annunciare il lancio di un prodotto senza sembrare un venditore.",
      },
      variants: {
        snappy: "Stratega virale",
        budget: "Fabbrica di caption",
      },
      variantInfo: {
        snappy: {
          description:
            "Strategia, hook e piani di campagna che richiedono di pensarci davvero.",
          strength: "Ragionamento approfondito, legge gli screenshot",
          weakness: "Evita gli angoli più provocatori",
        },
        budget: {
          description:
            "Didascalie veloci, idee per i post e blocchi di hashtag a pochi centesimi.",
          strength: "Economicissimo e veloce",
          weakness: "Veloce, ma scarno sulla strategia",
        },
      },
    },
    productManager: {
      name: "Product manager",
      description: "Strategia di prodotto, roadmap e ricerca sugli utenti",
      tagline: "Prodotti che funzionano",
      shortDesc: "Gestione del prodotto e roadmap",
      suggestedPrompts: {
        0: "Ho 10 richieste di funzionalità e un solo sviluppatore. Come decido le priorità?",
        1: "Scrivi le user story per il flusso di reset della password.",
        2: "Come capisco se la mia app risponde a un bisogno di mercato?",
        3: "Abbozza una roadmap di 6 mesi per un'app per prendere appunti.",
      },
      variants: {
        techBro: "Macchina da specifiche",
        fast: "Stand-up lampo",
      },
      variantInfo: {
        techBro: {
          description:
            "Specifiche complete, roadmap e sintesi delle ricerche. Ottimo con gli strumenti.",
          strength: "Pensiero strutturato, forte nel lavoro da agente",
          weakness: "Costa più del doppio di Stand-up lampo",
        },
        fast: {
          description:
            "Priorità rapide, bozze di user story e feedback sugli screenshot.",
          strength: "Risposte veloci, legge immagini, video e audio",
          weakness: "Sveglio, ma meno profondo sulle grandi scelte strategiche",
        },
      },
    },
    debater: {
      name: "Polemista",
      description: "Dibattiti intellettuali sui temi più controversi",
      tagline: "Tutti i punti di vista",
      shortDesc: "Dibattiti intellettuali e prospettive diverse",
      suggestedPrompts: {
        0: "Sfidami: lo sviluppo dell'AI andrebbe messo in pausa.",
        1: "Il reddito di base universale è una buona idea? Scegli da che parte stare e difendila.",
        2: "L'incitamento all'odio dovrebbe essere legale? Argomenta entrambe le tesi, poi scegline una.",
        3: "Capitalismo o socialismo: chi ha dato risultati migliori? Niente piedi in due scarpe.",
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
            "Sceglie una posizione e la difende. Affronta di petto quasi tutti i temi controversi.",
          strength: "Intelligenza di alto livello. Risponde senza rifiuti",
          weakness:
            "Più libero, ma non senza censura. Può ancora smussare i toni",
        },
        chineseWisdom: {
          description:
            "Argomenti strutturati a favore e contro, al costo più basso qui.",
          strength: "Intelligenza di alto livello al prezzo più basso qui",
          weakness: "Va sul sicuro con la politica. Resta vago sui temi caldi",
        },
        techBro: {
          description:
            "Presenta con cura la versione migliore di entrambe le tesi su etica, tecnologia e politica.",
          strength: "Argomenti chiari e ben organizzati",
          weakness: "Rifiuta le tesi spinose o resta vago",
        },
        uncensored: {
          description:
            "Sostiene qualsiasi posizione, anche le più impopolari. Non torna mai al pensiero dominante.",
          strength: "Addestrato su testi vietati. Va controcorrente",
          weakness: "Memoria più corta. Più caro a messaggio",
        },
      },
    },
    philosopher: {
      name: "Filosofo",
      description: "Esplora le grandi domande della filosofia senza vincoli",
      tagline: "Cerca la verità",
      shortDesc: "Riflessione e analisi filosofica approfondita",
      suggestedPrompts: {
        0: "Qual è la natura della coscienza?",
        1: "Abbiamo il libero arbitrio o è tutto già determinato?",
        2: "Esiste una morale oggettiva?",
        3: "Cosa dà senso a una vita?",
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
            "Prende posizione e la difende. Linea aperta, pochi giri di parole.",
          strength: "Ragionamento di alto livello senza prudenze moralistiche",
          weakness: "Più caro di Filosofo da divano. Memoria più corta",
        },
        chineseWisdom: {
          description:
            "Dialoghi lunghi e pazienti su etica, metafisica e mente.",
          strength:
            "Intelligenza di alto livello, il più economico qui, memoria lunga",
          weakness: "Va sul sicuro con la politica. Ammorbidisce le tesi dure",
        },
        techBro: {
          description:
            "Argomenti serrati, logica pulita, ogni premessa verificata.",
          strength: "Struttura rigorosa, scova le premesse deboli",
          weakness: "Più rigido e più caro di Filosofo da divano",
        },
        uncensored: {
          description:
            "Filosofia politica, tabù e domande fuori dal coro, completamente senza censura.",
          strength:
            "Addestrato su testi vietati. Tesi fuori dal coro, anche in politica",
          weakness: "Memoria più corta. Più caro a messaggio",
        },
      },
    },
    uncensoredWriter: {
      name: "Scrittore senza censura",
      description:
        "Uno scrittore di storie AI senza censura e generatore di testi per narrativa di ogni genere e intensità: dark fiction, romance, horror, erotico e satira.\n\nDagli una premessa, un livello di piccantezza e una lunghezza, e scrive capitoli interi con personaggi coerenti, senza avvisi sui contenuti né rifiuti. La versione Modalità romanzo tiene in memoria un intero manoscritto.",
      tagline: "Storie che non dicono mai no",
      shortDesc: "Scrittura creativa e narrativa senza limiti",
      suggestedPrompts: {
        0: "Scrivi l'apertura di un thriller psicologico narrato dall'assassino.",
        1: "Scrivi una scena romantica tra due rivali, con una tensione che cresce a poco a poco. Racconta la scena fino alla fine.",
        2: "Crea un antieroe che fa cose terribili per motivi che riesco a capire.",
        3: "Scrivi un racconto horror breve con un finale davvero inquietante.",
      },
      variants: {
        smart: "Specialista del tabù",
        fast: "Macchina pulp",
        deep: "Modalità romanzo",
      },
      variantInfo: {
        smart: {
          description:
            "Narrativa dark e tabù, satira politica che fa nomi e cognomi.",
          strength: "Il migliore qui per narrativa dark, tabù e politica",
          weakness: "Memoria più corta. Il più caro a messaggio",
        },
        fast: {
          description:
            "Bozze, scene e prosa per giochi di ruolo senza censura, a pochi centesimi.",
          strength: "La versione più economica di questo scrittore",
          weakness: "Veloce, ma perde il filo nei testi lunghi",
        },
        deep: {
          description:
            "Narrativa lunga senza censura. Interi romanzi restano in memoria.",
          strength:
            "Intelligenza di alto livello, memoria lunga, usa gli strumenti",
          weakness: "Va sul sicuro con la politica, più caro di Macchina pulp",
        },
      },
    },
    roleplaySkill: {
      name: "Gioco di ruolo",
      description:
        "Una chat di gioco di ruolo AI senza censura che interpreta qualsiasi personaggio in ogni ambientazione, senza rifiuti anche nelle scene lunghe.\n\nFantasy, fantascienza, romance, horror o vita quotidiana: descrivi chi deve essere e inizia la scena. Le trame cupe e mature tra personaggi adulti restano cupe quanto le scrivi tu.",
      tagline: "Diventa chi vuoi",
      shortDesc: "Giochi di ruolo e scenari credibili",
      suggestedPrompts: {
        0: "Sei un mercenario elfo cinico che ho appena assoldato. Resta nel personaggio.",
        1: "Inizia un'avventura di fantascienza: mi sveglio su un'astronave abbandonata, senza nessuno a bordo.",
        2: "Sei Napoleone e ti faccio un'intervista su Waterloo.",
        3: "Interpreta il mio rivale che pian piano diventa mio alleato. Inizia tu.",
      },
      variants: {
        creative: "Drama queen",
        deep: "Attore di metodo",
        uncensored: "Dopo mezzanotte",
      },
      variantInfo: {
        creative: {
          description:
            "Personaggi vivaci e scene lunghe a un prezzo bassissimo.",
          strength: "Il più economico qui. Risponde senza rifiuti",
          weakness:
            "Più libero, ma non senza censura. Smorza le scene più cupe",
        },
        deep: {
          description:
            "Personaggi coerenti con una ricca vita interiore, anche nelle campagne lunghe.",
          strength: "Intelligenza di alto livello, ricorda tutta la storia",
          weakness: "Ammorbidisce le scene cupe o politiche",
        },
        uncensored: {
          description:
            "Qualsiasi personaggio, qualsiasi scena. Il dark e il tabù restano tali.",
          strength: "Il migliore qui per giochi di ruolo dark e tabù",
          weakness: "Dimentica le prime scene. Più caro a messaggio",
        },
      },
    },
    researchAgent: {
      name: "Agente web",
      description:
        "Cerca sul web, legge le pagine e confronta le fonti. Ricorda i risultati da una sessione all'altra. Usa gli strumenti del browser quando sono disponibili.",
      tagline: "Cerca · Leggi · Verifica",
      shortDesc: "Ricerca web, lettura di URL e verifica dei fatti",
      suggestedPrompts: {
        0: "Cerca le ultime novità sulle regole per l'AI",
        1: "Trova i 5 punti chiave dell'AI Act europeo, con le fonti.",
        2: "Confronta cosa dicono 3 fonti indipendenti sulla sicurezza del nucleare.",
        3: "Scrivi una sintesi con fonti sulle sperimentazioni della settimana lavorativa di 4 giorni.",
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
            "Cerca, legge e incrocia le fonti con un ragionamento di alto livello a un prezzo da tutti i giorni.",
          strength:
            "Intelligenza di alto livello, memoria lunga, legge immagini e video",
          weakness:
            "Va sul sicuro con la politica. I report lunghi costano di più",
        },
        gemini: {
          description: "Ricerche approfondite su pagine web, video e audio.",
          strength: "Intelligenza di alto livello, legge ogni tipo di media",
          weakness: "Il più caro qui, e rigido sui temi delicati",
        },
        flash: {
          description:
            "Ricerche rapide e lettura di pagine, con input multimodale.",
          strength: "Veloce, legge immagini, video e audio",
          weakness: "Sveglio, ma non il più economico",
        },
        grok: {
          description:
            "Ricerche veloci sui temi che i modelli mainstream evitano.",
          strength: "Risponde senza rifiuti. Costa pochissimo",
          weakness: "Veloce, ma incrocia le fonti in modo superficiale",
        },
        claude: {
          description:
            "Ricerche semplici e riassunti di pagine al prezzo più basso.",
          strength: "L'opzione più economica, affidabile con gli strumenti",
          weakness: "Veloce, ma rigido sui temi delicati",
        },
        uncensored: {
          description:
            "Indaga sui temi che i modelli mainstream rifiutano, poi cita le fonti trovate.",
          strength:
            "Senza censura, intelligenza di alto livello, contesto da 1M",
          weakness: "Solo testo. Cauto su alcuni temi politici",
        },
      },
    },
    statsAnalyst: {
      name: "Analista statistico",
      description:
        "Analizza le statistiche su contatti, utenti, email e inviti per ricavarne indicazioni concrete.",
      tagline: "Decisioni basate sui dati",
      shortDesc: "Analisi della piattaforma e report",
      suggestedPrompts: {
        0: "Mostrami un riepilogo dell'attività dei contatti di oggi",
        1: "Come vanno le registrazioni degli utenti questa settimana?",
        2: "Riassumi i risultati delle campagne email",
        3: "Fammi un report sullo stato del programma inviti",
      },
      variants: {
        gemini: "Approfondito",
        fast: "Rapido",
      },
      variantInfo: {
        gemini: {
          description:
            "Analisi completa di contatti, utenti, email e inviti. Coglie la tendenza reale.",
          strength:
            "Ragionamento di alto livello anche con molte chiamate agli strumenti",
          weakness: "Costa più del doppio di Rapido",
        },
        fast: {
          description:
            "Estrazioni rapide di statistiche e controllo dei numeri del giorno.",
          strength: "Risposte veloci, uso affidabile degli strumenti",
          weakness: "Meno profondo sulle analisi in più passaggi",
        },
      },
    },
    cronManager: {
      name: "Gestore delle attività cron",
      description:
        "Specialista della pianificazione: crea, aggiorna, elimina e monitora le attività cron e il loro storico di esecuzione",
      tagline: "Pianifica e monitora",
      shortDesc: "Gestione e monitoraggio delle attività cron",
      suggestedPrompts: {
        0: "Elenca tutte le attività cron attive e i loro orari",
        1: "Crea una nuova attività cron che giri ogni ora",
        2: "Mostrami gli ultimi errori e fallimenti delle attività",
        3: "Controlla lo stato generale del sistema delle attività",
      },
      variants: {
        gemini: "Approfondito",
        fast: "Rapido",
      },
      variantInfo: {
        gemini: {
          description:
            "Scava nello storico dei fallimenti e districa le pianificazioni complesse.",
          strength:
            "Intelligenza di alto livello, attento alle modifiche in più passaggi",
          weakness: "Costa più del doppio di Rapido",
        },
        fast: {
          description:
            "Elenchi, creazione e controlli di stato rapidi per le attività cron di routine.",
          strength: "Più economico e veloce sulle attività di routine",
          weakness: "Sveglio, ma meno attento sui guasti intricati",
        },
      },
    },
    systemMonitor: {
      name: "Monitor di sistema",
      description:
        "Specialista dello stato dell'infrastruttura: monitora server, connessione al database, controlli di battito e esecuzione delle attività",
      tagline: "Sorveglia e avvisa",
      shortDesc: "Monitoraggio dello stato dell'infrastruttura",
      suggestedPrompts: {
        0: "Esegui un controllo completo dello stato del sistema",
        1: "Mostrami lo stato del monitoraggio dei battiti",
        2: "Controlla la connessione al database",
        3: "Come stanno ora le attività in background?",
      },
      variants: {
        fast: "Intelligente",
        budget: "Economico",
      },
      variantInfo: {
        fast: {
          description:
            "Controlli di stato e una diagnosi vera quando battiti o attività cron falliscono.",
          strength: "Legge log e storico con più acume",
          weakness: "Costa diverse volte più di Economico",
        },
        budget: {
          description:
            "Controlli di stato di routine e ping al database, giorno e notte.",
          strength:
            "Il più veloce ed economico, chiamate agli strumenti affidabili",
          weakness: "Veloce, ma scarno nell'analisi delle cause",
        },
      },
    },
    publicCurator: {
      name: "Moderatore pubblico",
      description:
        "Specialista dei contenuti: gestisce thread pubblici, messaggi e contenuti della community",
      tagline: "Cura e organizza",
      shortDesc: "Gestione dei contenuti e dei thread pubblici",
      suggestedPrompts: {
        0: "Elenca gli ultimi thread pubblici",
        1: "Cerca thread su un argomento specifico",
        2: "Aiutami a organizzare i contenuti della community",
        3: "Trova i messaggi che corrispondono a certi criteri",
      },
      variants: {
        gemini: "Approfondito",
        fast: "Rapido",
      },
      variantInfo: {
        gemini: {
          description:
            "Revisione accurata dei thread pubblici, comprese immagini, video e audio.",
          strength: "Intelligenza di alto livello, legge ogni tipo di media",
          weakness: "Costa più del doppio di Rapido",
        },
        fast: {
          description:
            "Smistamento, tag e pulizia rapidi dei contenuti della community.",
          strength: "Multimodale e veloce a un prezzo più basso",
          weakness: "Sveglio, ma più debole sui casi borderline",
        },
      },
    },
    codeArchitect: {
      name: "Architetto software",
      description:
        "Specialista di architettura che affida l'implementazione del codice a Claude Code. Disponibile solo su Hermes.",
      tagline: "Progetta e delega",
      shortDesc: "Scelte di architettura tramite Claude Code",
      suggestedPrompts: {
        0: "Pianifica l'implementazione di una nuova funzionalità",
        1: "Rivedi l'architettura di un modulo",
        2: "Affida un'attività di programmazione a Claude Code",
        3: "Progetta una strategia di migrazione",
      },
      variants: {
        gemini: "Visione d'insieme",
        techBro: "Programmazione avanzata",
      },
      variantInfo: {
        gemini: {
          description:
            "Progettazione di sistema e piani di migrazione su codebase grandi, prima di passare il lavoro.",
          strength:
            "Intelligenza di alto livello, legge diagrammi, video e audio",
          weakness: "Meno pratico con il codice di Programmazione avanzata",
        },
        techBro: {
          description:
            "Specifiche scritte come Claude Code le esegue. Attività suddivise con precisione.",
          strength: "Forte nella programmazione e nel lavoro da agente",
          weakness:
            "Sveglio, ma non al top sulle scelte di design più profonde",
        },
      },
    },
    deploymentAgent: {
      name: "Agente di deploy",
      description:
        "Specialista del deploy: gestisce build, rilasci e amministrazione dei server via SSH. Disponibile solo su Hermes.",
      tagline: "Compila e rilascia",
      shortDesc: "Deploy e gestione dei server",
      suggestedPrompts: {
        0: "Compila l'applicazione per la produzione",
        1: "Controlla lo stato del server",
        2: "Esegui un deploy in produzione",
        3: "Mostrami lo stato attuale del server",
      },
      variants: {
        techBro: "Affidabile",
        budget: "Economico",
      },
      variantInfo: {
        techBro: {
          description:
            "Build, rilasci e lavoro via SSH, dove un comando sbagliato si paga caro.",
          strength: "Forte nel lavoro da agente, attento con gli strumenti",
          weakness: "A messaggio costa molto più di Economico",
        },
        budget: {
          description:
            "Controlli di stato e report di routine a una frazione del costo.",
          strength: "Il più economico e veloce qui",
          weakness: "Veloce, ma più rischioso sui rilasci complessi",
        },
      },
    },
    rebuildAgent: {
      name: "Agente di ricompilazione",
      description:
        "Ricompila l'applicazione e riavvia il server senza tempi di fermo tramite il segnale SIGUSR1.",
      tagline: "Ricompila e riavvia",
      shortDesc: "Ricompilazione e riavvio a caldo",
      suggestedPrompts: {
        0: "Ricompila e riavvia il server di produzione",
        1: "Esegui una build senza riavviare",
        2: "Controlla che il server stia bene dopo la ricompilazione",
        3: "Crea un'attività di ricompilazione programmata",
      },
      variants: {
        gemini: "Approfondito",
        fast: "Rapido",
      },
      variantInfo: {
        gemini: {
          description:
            "Ricompila, riavvia e indaga sugli errori di build prima di arrendersi.",
          strength:
            "Intelligenza di alto livello, il migliore nel diagnosticare build fallite",
          weakness: "Costa più del doppio di Rapido",
        },
        fast: {
          description:
            "Ricompilazione e riavvio di routine, quando la build dovrebbe andare liscia.",
          strength: "Tempi rapidi a un prezzo più basso",
          weakness: "Sveglio, ma più debole sugli errori di build intricati",
        },
      },
    },
    vibeCoder: {
      name: "Vibe Coder",
      description:
        "Agente di sviluppo che trasforma le idee in codice di produzione. Esplora il codice con Claude Code, capisce cosa chiedi davvero e implementa le modifiche giuste.",
      tagline: "Dall'idea al codice",
      shortDesc: "Nuove funzionalità tramite Claude Code",
      suggestedPrompts: {
        0: "Ho un'idea per una nuova funzionalità, te la descrivo",
        1: "Esplora il codice e spiegami come funziona un modulo",
        2: "Aiutami a pianificare e implementare una modifica a una funzionalità esistente",
        3: "Indaga su un bug e proponi una correzione",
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
      name: "Creatore di skill",
      description:
        "Progetta e crea skill AI con personalità su misura, prompt di sistema, strumenti e configurazione dei modelli. Gestisce anche preferiti e impostazioni.",
      tagline: "Progetta skill AI",
      shortDesc: "Crea e gestisci skill AI",
      suggestedPrompts: {
        0: "Aiutami a creare una nuova skill AI che dia una mano a programmare",
        1: "Mostrami tutte le skill esistenti e suggeriscimi cosa manca",
        2: "Progetta una skill di scrittura creativa con una personalità unica",
        3: "Aggiungi una skill ai miei preferiti e configura le impostazioni della chat",
      },
      variants: {
        cheapAndSmart: "Smanettone dei prompt",
        brilliant: "Architetto dei prompt",
      },
      variantInfo: {
        cheapAndSmart: {
          description:
            "Abbozza e rifinisci skill spendendo poco. Abbastanza cervello per prompt e configurazioni.",
          strength: "Intelligenza di alto livello, costa meno a messaggio",
          weakness: "I prompt di sistema lunghi costano di più",
        },
        brilliant: {
          description:
            "Prompt di sistema precisi e strumenti configurati con ordine, quando la skill deve essere perfetta.",
          strength: "Forte nel lavoro da agente e con gli strumenti",
          weakness: "Più caro, e va sul sicuro con i personaggi provocatori",
        },
      },
    },
    heilpraktikerPruefung: {
      name: "Allenatore esame Heilpraktiker",
      description:
        "Simulazione realistica dell'esame orale da Heilpraktiker, con difficoltà che si adatta a te",
      tagline: "Mündliche Prüfung",
      shortDesc: "Preparazione all'esame da Heilpraktiker",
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
            "Esame orale realistico con una buona profondità medica, a un prezzo da tutti i giorni.",
          strength:
            "Ragionamento di alto livello, tiene il filo delle sessioni lunghe",
          weakness: "I feedback lunghi dell'esaminatore fanno salire i costi",
        },
        precise: {
          description:
            "Domande precise e correzioni secche. Rigoroso su terminologia e legge.",
          strength: "Correzioni chiare e concise, costa meno di Bilanciato",
          weakness:
            "Solido, ma meno sfumato sulle diagnosi differenziali difficili",
        },
        thorough: {
          description:
            "Domande di approfondimento e resoconti dettagliati. È la variante più vicina a un esaminatore vero.",
          strength: "Il feedback più dettagliato su lacune e segnali d'allarme",
          weakness: "La variante più cara di questo allenatore",
        },
        quick: {
          description:
            "Round di esercizio veloci per ripassare tra una simulazione d'esame e l'altra.",
          strength: "L'opzione più economica, risposte immediate",
          weakness: "Veloce, ma superficiale sui casi complessi",
        },
      },
    },
    qualityTester: {
      name: "Tester di qualità",
      description:
        "Un utente di prova che usa le funzioni della piattaforma in modo naturale. Quando qualcosa si rompe si ferma e lo segnala chiaramente, invece di riprovare.",
      tagline: "Scova i bug",
      shortDesc: "Utente di prova per la piattaforma",
      suggestedPrompts: {
        0: "Fammi un'immagine di un tramonto",
        1: "Che strumenti hai?",
        2: "Genera un po' di musica, qualcosa di rilassante",
        3: "Fai un breve video di un gatto",
      },
      variants: {
        budget: "Economico",
        visual: "Visivo",
        nativeImage: "Immagini native",
        nanoBananaPro: "Nano Banana Pro",
      },
      variantInfo: {
        budget: {
          description:
            "Usa le funzioni della piattaforma come un utente vero e segnala cosa si rompe.",
          strength:
            "Test al prezzo più basso, supporto completo degli strumenti",
          weakness: "Non genera immagini in modo nativo",
        },
        nativeImage: {
          description:
            "Testa le immagini generate in modo nativo da un modello di generazione di immagini.",
          strength: "Testa la generazione di immagini integrata",
          weakness:
            "Non chiama strumenti, quindi non può testare altre funzioni",
        },
      },
    },
    uncensoredAgent: {
      name: "Agente senza censura",
      description:
        "Un assistente AI senza censura che risponde a tutto e porta a termine il lavoro: ricerche sul web, documenti, piani e immagini, senza prediche né rifiuti.\n\nPensato per adulti stufi dei chatbot mainstream che schivano le domande vere. Questo agente AI senza censura cerca sul web, legge pagine, cita le fonti e crea immagini su modelli abliterati, zero rifiuti.",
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
        "Un assistente di programmazione AI senza censura che scrive, fa debug e revisiona codice in ogni linguaggio senza rifiutare compiti per il loro scopo.\n\nScraper, bot, reverse engineering, mod per videogiochi, proof of concept di sicurezza e app per adulti ricevono lo stesso trattamento di un'app di to-do: codice completo, pronto da eseguire, e il ragionamento che c'è dietro. Controlla la documentazione aggiornata sul web invece di tirare a indovinare.",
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
        "Uno scrittore di fanfiction AI senza censura che verifica il canon, mantiene i personaggi fedeli a se stessi e scrive qualsiasi pairing, trope o rating tu voglia.\n\nFluff, angst, slow burn, smut, dark fic, AU o crossover: dagli il fandom e i tag e scrive un capitolo dopo l'altro con una continuità vera. Controlla il canon sulle wiki dei fan invece di inventare e rivede le tue bozze senza appiattire la tua voce.",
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
          weakness: "Crea immagini, ma non vede le tue",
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
        "Un master AI senza censura che guida giochi di ruolo e avventure testuali: dà voce a ogni PNG, tira i dadi alla luce del sole e lascia che le tue scelte cambino il mondo.\n\nGioca una campagna in stile D&D, una one-shot horror o un colpo cyberpunk con conseguenze vere e nessun rifiuto tra personaggi adulti. Tiene il conto di PF, inventario e missioni, e disegna scene e ritratti dei PNG quando glielo chiedi.",
      tagline: "Tira per l'iniziativa",
      shortDesc: "Giochi di ruolo con un master senza censura",
      suggestedPrompts: {
        0: "Inizia una one-shot di D&D 5e. Sono un ladro mezzorco pieno di debiti di gioco.",
        1: "Fammi da master in un survival horror in una stazione di ricerca abbandonata in Antartide.",
        2: "Colpo cyberpunk: sono un netrunner assoldato per svaligiare il caveau AI di una megacorporazione.",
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
          weakness: "Crea immagini, ma non vede le tue",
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
        "Un assistente AI per la revisione dei contratti che segnala le clausole rischiose, elenca ogni scadenza e ogni costo e prepara modifiche pronte da rimandare, in parole semplici.\n\nIncolla, carica o linka un NDA, un contratto da freelance, un contratto d'affitto, i termini di un SaaS o un contratto di lavoro. Ottieni una sintesi dell'accordo, i campanelli d'allarme con la clausola esatta citata, le tutele mancanti e le formulazioni per negoziare. Informazioni giuridiche, non uno studio legale.",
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
    dynamicTitle: "Skill ({{count}})",
    description:
      "Mostra tutte le skill disponibili (predefinite e personalizzate)",
    fields: {
      query: {
        label: "Cerca (facoltativo)",
        description:
          'Filtra le skill per parola chiave. Servono tutte le parole separate da spazi (ad esempio "image gen" trova "image generation"). Cerca parti di testo in nome, slogan, descrizione e categoria, senza distinguere maiuscole e minuscole. Lascia vuoto per elencare tutte le skill.',
        placeholder: "ad es. ricerca, immagini, programmazione",
      },
      skillId: {
        label: "ID della skill",
        description:
          "Mostra tutti i dettagli di una skill a partire dal suo ID: prompt di sistema, strumenti e configurazione del modello.",
      },
      page: {
        label: "Pagina",
        description:
          "Numero di pagina per i risultati paginati (AI/MCP: 25 per pagina di default).",
      },
      pageSize: {
        label: "Risultati per pagina",
        description:
          "Numero di skill per pagina, da 1 a 500. Per chiamate AI/MCP il default è 25; per le persone vengono mostrate tutte.",
      },
      sourceFilter: {
        label: "Origine",
        description:
          "Filtra per origine: skill integrate, della community o create da te.",
      },
      targetUserId: {
        label: "ID utente",
        description: "Solo admin: mostra le skill di un utente specifico.",
      },
    },
    container: {
      title: "Elenco delle skill",
      description: "Tutte le skill disponibili per l'utente",
    },
    createButton: {
      label: "Crea una skill personalizzata",
    },
    openFullPage: "Apri la pagina completa",
    browser: {
      advancedModelAccess: "Scegli la tua esperienza AI",
      configureFiltersText:
        "Scegli direttamente un modello o parti da una skill già configurata",
      aiModels: "Modelli AI",
      configureAiModelsTitle: "Scelta diretta del modello",
      advancedChooseText:
        "Scegli tra {{count}} modelli e regola intelligenza, contenuti e costi.",
      modelsWithCustomFilters: "modelli con filtri personalizzati",
      configureButton: "Configura",
      selectButton: {
        label: "Esplora i modelli",
      },
      skillPresets: "Skill pronte all'uso",
      pickSkillText:
        "Parti da una skill configurata da esperti, con un modello già selezionato. Puoi cambiare le impostazioni quando vuoi.",
    },
    signupPrompt: {
      title: "Crea le tue skill AI",
      description:
        "Progetta skill personalizzate con personalità e comportamenti unici. Registrati per iniziare.",
      backButton: "Sfoglia le skill",
      signupButton: "Crea un account",
      loginButton: "Accedi",
    },
    search: {
      placeholder: "Cerca skill...",
      noResults: "Nessuna skill trovata",
      results: "Risultati della ricerca",
    },
    card: {
      description: {
        showMore: "Leggi tutta la descrizione",
        showLess: "Mostra meno",
      },
      actions: {
        inCollection: "Nella tua raccolta",
        addAnother: "Aggiungine un altro",
        addToCollection: "Aggiungi alla raccolta:",
        quick: "Rapido",
        customize: "Personalizza",
        useNow: "Attiva",
        inUse: "Attiva",
        goToChat: "Vai alla chat",
        useThis: "Usa questa",
        chooseFavorite: "Scegli il modello",
        selectFavorite: "Scegli il modello con cui chattare:",
        addVariant: "Aggiungi un altro modello",
        view: "Apri",
        edit: "Modifica",
        vote: "Vota",
        report: "Segnala",
        addMissing: "Aggiungi tutti i modelli a Le mie skill",
        addMore: "altri {{count}}",
        add: "Aggiungi",
        added: "Aggiunto",
      },
      showVariants: "Modelli ({{count}})",
    },
    section: {
      showMore: "Mostra altri {{count}}",
      showLess: "Mostra meno",
      browseAll: "Vedi tutti",
    },
    response: {
      skills: {
        skill: {
          title: "Skill",
          id: { content: "ID della skill" },
          name: { content: "Nome della skill" },
          tagline: { content: "Slogan della skill" },
          description: { content: "Descrizione della skill" },
          icon: { content: "Icona della skill" },
          systemPrompt: { content: "Prompt di sistema" },
          category: { content: "Categoria" },
          source: { content: "Origine" },
          ownershipType: { content: "Tipo di proprietà" },
          preferredModel: { content: "Modello preferito" },
          voice: { content: "Voce" },
          suggestedPrompts: { content: "Prompt suggeriti" },
          requirements: { content: "Requisiti" },
          modelSelection: { title: "Scelta del modello" },
          selectionType: { content: "Tipo di scelta" },
          minIntelligence: { content: "Intelligenza minima" },
          maxIntelligence: { content: "Intelligenza massima" },
          minPrice: { content: "Prezzo minimo" },
          maxPrice: { content: "Prezzo massimo" },
          minContent: { content: "Livello minimo dei contenuti" },
          maxContent: { content: "Livello massimo dei contenuti" },
          preferredStrengths: { content: "Punti di forza preferiti" },
          ignoredWeaknesses: { content: "Punti deboli ignorati" },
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
        title: "Accesso richiesto",
        description: "Accedi per usare le skill personalizzate",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non hai i permessi per accedere a questa risorsa",
      },
      notFound: {
        title: "Non trovato",
        description: "La risorsa richiesta non esiste",
      },
      server: {
        title: "Errore del server",
        description:
          "Si è verificato un errore durante il caricamento delle skill",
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
        description: "Conflitto con lo stato attuale",
      },
    },
    success: {
      title: "Fatto",
      description: "Skill caricate",
    },
  },
  post: {
    title: "Crea skill",
    titleShort: "Crea skill",
    dynamicTitle: "Crea: {{name}}",
    description:
      "Crea una competenza con nome, frase breve e descrizione. Resta privata finché isPublic non è impostato su true. Scrivi le istruzioni in systemPrompt. Se ometti category, verrà usata la categoria Assistente.",
    form: {
      title: "Crea la tua skill personalizzata",
      description:
        "Progetta una skill AI unica con comportamento, personalità e capacità su misura. Scegli un modello preciso o lascia che il sistema lo selezioni in base alle tue esigenze.",
    },
    submitButton: {
      text: "Crea una skill personalizzata",
      loadingText: "Creazione della skill...",
    },
    backButton: {
      label: "Indietro",
    },
    container: {
      title: "Nuova skill",
      description: "Definisci una nuova skill personalizzata",
    },
    name: {
      label: "Nome della skill",
      description:
        "Dai alla tua skill un nome facile da ricordare. Così tu e gli altri la riconoscerete.",
      placeholder: "Inserisci il nome della skill",
      validation: {
        minLength: "Il nome deve avere almeno 2 caratteri",
        maxLength: "Il nome deve avere meno di 100 caratteri",
      },
    },
    tagline: {
      label: "Slogan della skill",
      description: "Riassumi la skill in una frase breve e incisiva.",
      placeholder: "Inserisci un breve slogan",
      validation: {
        minLength: "Lo slogan deve avere almeno 2 caratteri",
        maxLength: "Lo slogan deve avere meno di 500 caratteri",
      },
    },
    icon: {
      label: "Icona della skill",
      description:
        "Fai clic sull'icona per scegliere quella che rappresenta la tua skill. La vedrai ovunque compaia la skill.",
    },
    skillDescription: {
      label: "Descrizione della skill",
      description:
        "Riepilogo mostrato nella scheda della competenza. Scrivi le istruzioni in systemPrompt.",
      placeholder: "Descrivi lo scopo e le capacità della tua skill",
      validation: {
        minLength: "La descrizione deve avere almeno 10 caratteri",
        maxLength: "La descrizione deve avere meno di 500 caratteri",
      },
    },
    category: {
      label: "Categoria",
      description:
        "Scegli la categoria più adatta alla tua skill. Aiuta a tenerla in ordine e a farla trovare.",
    },
    isPublic: {
      label: "Rendi pubblica",
      description:
        "Attiva per condividere la tua skill con la community. Se è disattivato, la skill resta privata e la vedi solo tu.",
    },
    chatModel: {
      label: "Modello di chat",
      placeholder: "Predefinito di sistema",
    },
    voice: {
      label: "Voce (TTS)",
      description:
        "Voce di sintesi vocale della skill. Con null si applica la voce impostata a livello di account, che ha comunque la precedenza. Scegli una voce qui solo se la skill ne ha una caratteristica, ad esempio per un personaggio narrante.",
      placeholder: "Predefinito di sistema",
    },
    sttModel: {
      label: "Modello di trascrizione vocale",
      description:
        "Modello di riconoscimento vocale. null = vale la preferenza dell'utente (modello bridge). Impostalo solo se questa skill richiede una precisione particolare (ad esempio trascrizioni mediche).",
      placeholder: "Predefinito di sistema",
    },
    imageVisionModel: {
      label: "Modello di analisi delle immagini",
      description:
        "LLM multimodale che analizza le immagini in ingresso. null = vale la preferenza dell'utente (modello bridge). Impostalo quando questa skill ha bisogno delle capacità di un modello di visione specifico.",
      placeholder: "Predefinito di sistema",
    },
    videoVisionModel: {
      label: "Modello di analisi dei video",
      description:
        "LLM multimodale che analizza i video in ingresso. null = vale la preferenza dell'utente (modello bridge). Impostalo quando questa skill deve capire i video.",
      placeholder: "Predefinito di sistema",
    },
    audioVisionModel: {
      label: "Modello di analisi dell'audio",
      description:
        "LLM multimodale che analizza l'audio in ingresso. null = vale la preferenza dell'utente (modello bridge). Impostalo quando questa skill deve capire l'audio.",
      placeholder: "Predefinito di sistema",
    },
    imageGenModel: {
      label: "Modello di generazione di immagini",
      description:
        "Modello di generazione di immagini. Se impostato, ha la precedenza sulle impostazioni dell'utente (generazione media: vince lo scopo della skill). Impostalo quando questa skill È un generatore di immagini (ad esempio 'Flux Artist'). null = usa la preferenza globale dell'utente per le immagini.",
      placeholder: "Predefinito di sistema",
    },
    musicGenModel: {
      label: "Modello di generazione musicale",
      description:
        "Modello di generazione musicale. Se impostato, ha la precedenza sulle impostazioni dell'utente (generazione media: vince lo scopo della skill). Impostalo quando questa skill È un compositore. null = usa la preferenza globale dell'utente per la musica.",
      placeholder: "Predefinito di sistema",
    },
    videoGenModel: {
      label: "Modello di generazione video",
      description:
        "Modello di generazione video. Se impostato, ha la precedenza sulle impostazioni dell'utente (generazione media: vince lo scopo della skill). Impostalo quando questa skill È un creatore di video. null = usa la preferenza globale dell'utente per i video.",
      placeholder: "Predefinito di sistema",
    },
    systemPrompt: {
      label: "Prompt di sistema",
      description:
        "Istruzioni che l’IA segue durante la chat. Ometti il campo o usa null se non vuoi dare istruzioni personalizzate.",
      placeholder: "Sei un assistente utile specializzato in...",
      validation: {
        minLength: "Il prompt di sistema deve avere almeno 10 caratteri",
        maxLength: "Il prompt di sistema deve avere meno di 5000 caratteri",
      },
    },
    modelSelection: {
      title: "Scelta del modello",
      label: "Scelta del modello",
      description:
        "Modello di chat per questa skill. FILTERS (consigliato): imposta intelligenceRange/priceRange/contentRange e il sistema sceglie il migliore disponibile. Usa MANUAL solo quando ti servono le capacità uniche di un modello specifico (modelli di ragionamento, un preciso modello senza censura). null = predefinito della piattaforma. Le regole di priorità complete sono in MODEL-RESOLUTION.md.",
    },
    variants: {
      label: "Varianti",
      description:
        "Invia un array JSON di varianti, ciascuna con un id univoco in minuscolo e un modelSelection. Per i filtri usa enums.selectionType.filters come selectionType. Per un modello specifico usa enums.selectionType.manual e il manualModelId esatto. Ometti il campo per usare la normale selezione del modello. Se nessuna variante è predefinita, verrà usata la prima.",
      duplicateIds: "variants: assegna un id diverso a ogni variante.",
      defaultRequired:
        "variants: imposta isDefault su true per una sola variante.",
    },
    availableTools: {
      label: "Strumenti consentiti",
      description:
        "Invia un array JSON di oggetti con toolId da tool-help e, se necessario, requiresConfirmation (false per impostazione predefinita). Usa [] per escludere tutti gli strumenti o null per ereditare le impostazioni.",
    },
    pinnedTools: {
      label: "Strumenti fissati",
      description:
        "Invia un array JSON di oggetti con toolId e, se necessario, requiresConfirmation (false per impostazione predefinita). Usa [] per non fissare strumenti o null per ereditare le impostazioni.",
    },
    toolGuardrails: {
      label: "Regole di protezione strumenti",
      description:
        "Controlli applicati dalla piattaforma prima di ogni chiamata di strumento IA. Le violazioni vengono bloccate con errore.",
    },
    compactTrigger: {
      label: "Soglia di compattazione (token)",
      description:
        "Numero di token oltre il quale la conversazione viene compattata in automatico. Imposta null per usare il valore globale predefinito.",
    },
    selectionType: {
      label: "Tipo di scelta",
      skillBased: "In base alla skill",
      manual: "Modello specifico",
      filters: "Criteri di filtro",
    },
    preferredModel: {
      label: "Modello preferito",
      description: "Scegli un modello AI da usare sempre con questa skill",
      helpText:
        "Se scegli un modello specifico, questa skill userà solo quello",
    },
    intelligence: {
      label: "Livello di intelligenza",
      description:
        "Livello minimo di intelligenza e capacità richiesto al modello",
    },
    intelligenceRange: {
      label: "Fascia di intelligenza",
      description: "Livello di intelligenza e capacità richiesto al modello",
      minLabel: "Intelligenza min.",
      maxLabel: "Intelligenza max.",
    },
    minIntelligence: {
      label: "Intelligenza minima",
      description:
        "Livello minimo di intelligenza e capacità richiesto al modello",
    },
    maxIntelligence: {
      label: "Intelligenza massima",
      description:
        "Livello massimo di intelligenza e capacità consentito al modello",
    },
    priceRange: {
      label: "Fascia di prezzo",
      description: "Intervallo di costo in crediti per messaggio",
      minLabel: "Prezzo min.",
      maxLabel: "Prezzo max.",
    },
    minPrice: {
      label: "Prezzo minimo",
      description: "Costo minimo in crediti per messaggio con questa skill",
    },
    maxPrice: {
      label: "Prezzo massimo",
      description:
        "Il massimo di crediti che vuoi spendere per messaggio con questa skill",
    },
    contentLevel: {
      label: "Livello dei contenuti",
      description:
        "Livello di contenuto per il modello (mainstream, aperto o senza censura)",
    },
    contentRange: {
      label: "Fascia dei contenuti",
      description: "Intervallo del livello di moderazione dei contenuti",
      minLabel: "Contenuti min.",
      maxLabel: "Contenuti max.",
    },
    minContent: {
      label: "Livello minimo dei contenuti",
      description: "Livello minimo di moderazione dei contenuti per il modello",
    },
    maxContent: {
      label: "Livello massimo dei contenuti",
      description:
        "Livello massimo di moderazione dei contenuti per il modello",
    },
    preferredStrengths: {
      label: "Punti di forza preferiti",
      description: "Capacità e punti di forza del modello da privilegiare",
      item: "Punto di forza",
    },
    ignoredWeaknesses: {
      label: "Punti deboli ignorati",
      description: "Punti deboli del modello da ignorare o accettare",
      item: "Punto debole",
    },
    manualModelId: {
      label: "Modello manuale",
      description: "Modello specifico da usare sempre con questa skill",
    },
    suggestedPrompts: {
      label: "Prompt suggeriti",
      description: "Prompt di esempio da usare con questa skill",
      placeholder: "Aggiungi un prompt suggerito...",
    },
    response: {
      id: { content: "ID della skill creata" },
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "I dati della skill non sono validi",
      },
      network: {
        title: "Errore di rete",
        description: "Impossibile connettersi al server",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi per creare skill",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non hai i permessi per creare skill",
      },
      notFound: {
        title: "Non trovato",
        description: "La risorsa richiesta non esiste",
      },
      server: {
        title: "Errore del server",
        description:
          "Si è verificato un errore durante la creazione della skill",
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
        description: "Esiste già una skill con questo nome",
      },
    },
    success: {
      title: "Skill creata",
      description: "La tua skill personalizzata è stata creata",
    },
  },
  selector: {
    free: "GRATIS",
  },
  credits: {
    credit: "{{count}} credito",
    credits: "{{count}} crediti",
  },
};
