import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    models: "Modelli",
  },
  endpointCategories: {
    ai: "IA",
  },
  enums: {
    modelType: {
      text: "Testo",
      image: "Immagine",
      video: "Video",
      audio: "Audio",
    },
    content: {
      mainstream: "Convenzionale",
      open: "Aperto",
      uncensored: "Senza censura",
    },
    intelligence: {
      quick: "Rapido",
      smart: "Intelligente",
      brilliant: "Brillante",
    },
  },
  get: {
    title: "Catalogo dei modelli",
    titleShort: "Catalogo dei modelli",
    description:
      "Esplora tutti i modelli IA e filtrali per tipo (testo, immagini, video o audio), livello dei contenuti o intelligenza. Per i modelli video supportedDurations elenca le durate valide in secondi, supportedAspectRatios indica le proporzioni disponibili e supportedFrameImages mostra i fotogrammi accettati (first_frame parte da un’immagine, last_frame anima la scena fino all’immagine finale). allowedPassthroughParameters elenca altri parametri accettati, ad esempio negative_prompt e cfg_scale, mentre generateAudio indica se il video include l’audio. Quando chiami generate_video, usa l’ID del modello come valore di model. Un modello di IA riceve 40 modelli per pagina: il suggerimento dice quanti sono, con page arrivano i successivi.",
    dynamicTitle: "Modelli {{count}}",
    dynamicTitleNone: "Nessun modello trovato",
    searchWords: {
      imageEditing: "modificare modifica ritocco editor cambiare foto immagini",
    },
    hints: {
      page: "Modelli da {{from}} a {{to}} di {{count}}. Per gli altri imposta page su {{next}} o restringi la ricerca.",
      lastPage:
        "Modelli da {{from}} a {{to}} di {{count}}. Questa è l’ultima pagina.",
      none: "Nessun modello corrisponde a «{{query}}» ({{count}} controllati). Prova una sola parola, come un nome o un produttore, oppure cerca senza parole: tipo Immagine con input Immagine mostra tutti i modelli che modificano immagini.",
      noneInFilters:
        "Nessun modello rispetta tutti questi filtri insieme. Togline uno.",
      closest:
        "Nessun modello corrisponde a tutte le parole di «{{query}}». Questi si avvicinano di più.",
    },

    fields: {
      query: {
        label: "Cerca",
        description:
          "Parole dal nome del modello, dal produttore o da ciò che sa fare, ad esempio 'gemini', 'coding', 'uncensored', 'modifica immagini', 'image-to-video'. Si cercano tutte le parole e compaiono i risultati migliori. Lascia vuoto per elencare solo per tipo e input.",
        placeholder: "ad es. GPT, Gemini, programmazione, senza censura…",
      },
      modelType: {
        label: "Tipologia",
        description:
          "Filtra per tipo di modello: testo (chat/ LLM), immagine (produzione di immagini), video o audio (TTS / STT /music). Lasciare vuoto per tutti i tipi.",
        placeholder: "Tutti i tipi",
      },
      inputType: {
        label: "Input",
        description:
          "Solo i modelli che accettano questo tipo di input. Con il tipo Immagine e l’input Immagine compaiono quelli che sanno modificare un’immagine esistente.",
        placeholder: "Qualsiasi input",
      },
      contentLevel: {
        label: "Livello di contenuto",
        description:
          "Filtra per politica dei contenuti. Mainstream = filtri di sicurezza standard. Open = meno restrizioni. Uncensored = zero censura della piattaforma.",
        placeholder: "Tutti i livelli",
      },
      intelligence: {
        label: "Intelligenza",
        description:
          "Minimo livello di intelligenza. Rapido = veloce ed efficiente. Smart = qualità equilibrata. Brilliant = ragionamento profondo.",
        placeholder: "Tutti i livelli",
      },
      page: {
        label: "Pagina",
        description:
          "Quale pagina da 40 modelli restituire, a partire da 1. Lascia vuoto per la prima.",
      },
    },

    response: {
      models: "Modelli",
      totalCount: "Totale",
      matchedCount: "Corrispondenza",
      currentPage: "Pagina",
      totalPages: "Pagine",
      hint: "Hit",
      model: {
        id: "Modello ID",
        name: "Nome",
        provider: "Fornitore",
        type: "Tipologia",
        engine: "Motore vocale",
        description: "Designazione",
        contextWindow: "Contesto",
        parameterCount: "Parametri",
        intelligence: "Intelligenza",
        content: "Contenuti",
        price: "Prezzo (crediti)",
        priceUnit: "Base di prezzo",
        supportsTools: "Strumenti",
        utilities: "Capacità",
        inputs: "Ingressi",
        outputs: "Uscite",
        supportedDurations: "Durata (s)",
        supportedAspectRatios: "Proporzioni",
        supportedResolutions: "Risoluzioni",
        supportedFrameImages: "Tipi di immagine della cornice",
        generateAudio: "Genera Audio",
        supportedSizes: "Dimensioni esatte",
        allowedPassthroughParameters: "Parametri extra",
      },
    },

    priceUnit: {
      characters:
        "per {{amount}} caratteri ({{per1k}} crediti ogni 1.000 caratteri)",
      audioSeconds: "per {{amount}} secondi di audio",
      image: "per immagine",
      clip: "per clip",
      clipSeconds: "per clip da {{seconds}} secondi",
      request: "per richiesta",
      message:
        "per messaggio (~{{input}} token in ingresso + {{output}} in uscita)",
    },
    errors: {
      server: {
        title: "Errore del server",
        description: "Impossibile recuperare l'elenco dei modelli. Riprova.",
      },
      network: {
        title: "Errore di rete",
        description:
          "La connessione di rete è fallita. Controlla la connessione.",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore inaspettato.",
      },
      validation: {
        title: "Errore di convalida",
        description: "Parametri di filtro non validi.",
      },
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Devi essere connesso per visualizzare i modelli.",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non hai il permesso di accedere a questa risorsa.",
      },
      notFound: {
        title: "Non trovato",
        description: "Nessun modello trovato.",
      },
      conflict: {
        title: "Conflitto",
        description: "Richiedo un conflitto.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai dei cambiamenti insoddisfatti.",
      },
    },

    success: {
      title: "Modelli caricati",
      description: "L'elenco dei modelli AI recuperato con successo.",
    },

    browser: {
      subtitle:
        "Tutti i modelli della piattaforma con prezzo, finestra di contesto e livello di contenuto.",
      adminSubtitle:
        "I modelli attuali con il prezzo. Le voci dello stesso motore condividono una scheda, le versioni precedenti sono tra i modelli autorizzati.",
      voices: "{{count}} voci",
      emptyTitle: "Nessun modello corrisponde a questi filtri",
      emptyHint:
        "Scegli un altro tipo o livello di contenuto, oppure svuota la ricerca.",
      clearFilters: "Azzera filtri",
      toolCalls: "Chiamate a strumenti",
      context: "{{size}} di contesto",
      supportsTools: "✓ strumenti",
      noModels: "Nessun modello corrisponde ai tuoi filtri.",
      allLabel: "Tutti",
      free: "Gratis",
      credits: "- {{cost}} cr",
      ctx: "Ct.",
    },
  },
};
