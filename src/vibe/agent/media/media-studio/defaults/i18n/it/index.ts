import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    studio: "Media Studio",
    defaults: "Predefiniti",
  },

  get: {
    title: "Predefiniti dello Studio",
    titleShort: "Predefiniti Studio",
    description:
      "Il modello e il formato con cui parte lo Studio immagini e video. Valgono anche quando una chiamata a generate_image o generate_video omette un campo. Un valore passato nella chiamata vince sempre.",
    response: {
      image: "Immagine",
      video: "Video",
      model: "Modello",
      aspectRatio: "Rapporto d'aspetto",
      size: "Dimensione",
      quality: "Qualità",
      duration: "Durata in secondi",
      resolution: "Risoluzione",
    },
    success: {
      title: "Predefiniti caricati",
      description: "I tuoi predefiniti salvati dello Studio.",
    },
  },

  post: {
    title: "Salva i predefiniti dello Studio",
    titleShort: "Salva predefiniti",
    description:
      "Salva il modello e il formato con cui parte uno strumento dello Studio. Invia il set completo per quello strumento: un campo omesso resta senza predefinito. Ciò che il modello scelto non supporta viene saltato, mai forzato.",
    fields: {
      kind: {
        label: "Strumento",
        description: "image o video.",
        image: "Immagine",
        video: "Video",
      },
      model: {
        label: "Modello",
        description:
          "ID del modello dal catalogo immagini o video, ad es. qwen-edit. Vuoto = la scelta abituale.",
      },
      aspectRatio: {
        label: "Rapporto d'aspetto",
        description:
          'Rapporto predefinito, ad es. 9:16. "auto" = nessun rapporto inviato, decide il modello (i modelli di modifica mantengono la forma dell\'immagine di partenza).',
        auto: "Non impostato (decide il modello)",
        r1x1: "1:1",
        r16x9: "16:9",
        r9x16: "9:16",
        r4x3: "4:3",
        r3x4: "3:4",
        r3x2: "3:2",
        r2x3: "2:3",
        r21x9: "21:9",
        r9x21: "9:21 (video)",
      },
      size: {
        label: "Dimensione",
        description: "Solo immagini. Per modelli con dimensioni fisse.",
        square: "Quadrato 1024",
        landscape: "Orizzontale 1792",
        portrait: "Verticale 1792",
      },
      quality: {
        label: "Qualità",
        description: "Solo immagini. Per modelli con impostazione di qualità.",
        standard: "Standard",
        hd: "HD",
      },
      duration: {
        label: "Durata in secondi",
        description: "Solo video, ad es. 5 o 10.",
      },
      resolution: {
        label: "Risoluzione",
        description: "Solo video, ad es. 720p o 1080p.",
      },
    },
    submit: "Salva predefiniti",
    success: {
      title: "Predefiniti salvati",
      description: "Da ora lo Studio parte con queste impostazioni.",
    },
    errors: {
      wrongKind: "{{field}} non vale per i predefiniti {{kind}}.",
      unknownModel: "{{model}} non è un modello {{kind}}.",
      ratio: "{{ratio}} non è disponibile per le immagini.",
    },
  },

  widget: {
    empty:
      "Nessun predefinito salvato. Lo Studio parte con la scelta abituale.",
    notSet: "Non impostato",
    usual: "Scelta abituale",
    secondsValue: "{{seconds}} s",
    openStudio: "Apri lo Studio {{kind}}",
    loading: "Caricamento…",
  },

  errors: {
    validation: {
      title: "Predefiniti non validi",
      description: "Controlla strumento, modello e formato, poi riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per salvare i predefiniti dello Studio.",
    },
    forbidden: {
      title: "Nessun accesso",
      description: "Puoi modificare solo i tuoi predefiniti.",
    },
    notFound: {
      title: "Niente di salvato",
      description: "Non ci sono ancora predefiniti dello Studio.",
    },
    server: {
      title: "Salvataggio non riuscito",
      description: "Non è stato possibile salvare i predefiniti. Riprova.",
    },
    network: {
      title: "Connessione persa",
      description: "Controlla la connessione e riprova.",
    },
    unknown: {
      title: "Qualcosa è andato storto",
      description: "Riprova.",
    },
    conflict: {
      title: "Modificato altrove",
      description:
        "I predefiniti sono cambiati in un'altra scheda. Ricarica e riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Prima salva o annulla le modifiche.",
    },
  },
};
