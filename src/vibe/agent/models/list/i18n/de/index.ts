import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  tags: {
    models: "Modelle",
  },
  endpointCategories: {
    ai: "KI",
  },
  enums: {
    modelType: {
      text: "Text",
      image: "Bild",
      video: "Video",
      audio: "Audio",
    },
    content: {
      mainstream: "Mainstream",
      open: "Offen",
      uncensored: "Unzensiert",
    },
    intelligence: {
      quick: "Schnell",
      smart: "Intelligent",
      brilliant: "Brillant",
    },
  },
  get: {
    title: "Modellkatalog",
    titleShort: "Modellkatalog",
    description:
      "Alle KI-Modelle durchsuchen. Nach Typ (text/image/video/audio), Inhaltsstufe, Intelligenz filtern. Für Videomodelle: supportedDurations = gültige Cliplängen in Sekunden, supportedAspectRatios = gültige Seitenverhältnisse, supportedFrameImages = akzeptierte Frame-Eingaben (first_frame = Bild-zu-Video, last_frame = Animation zu einem Endbild), allowedPassthroughParameters = weitere Optionen (z.B. negative_prompt, cfg_scale), generateAudio = Modell erzeugt Audio im Video. Model-ID als model-Parameter bei generate_video übergeben. Ein KI-Modell bekommt 40 Modelle pro Seite: Der Hinweis nennt die Gesamtzahl, mit page kommen die nächsten.",
    dynamicTitle: "{{count}} Modelle",
    dynamicTitleNone: "Kein Modell gefunden",
    searchWords: {
      imageEditing:
        "bearbeiten bearbeitung bildbearbeitung retuschieren ändern foto",
    },
    hints: {
      page: "Modelle {{from}} bis {{to}} von {{count}}. Für weitere page auf {{next}} setzen oder die Suche eingrenzen.",
      lastPage:
        "Modelle {{from}} bis {{to}} von {{count}}. Das ist die letzte Seite.",
      none: "Kein Modell passt zu „{{query}}“ ({{count}} durchsucht). Ein einzelnes Wort hilft, etwa ein Name oder Hersteller. Oder ganz ohne Suchwort: Typ Bild mit Eingabe Bild zeigt alle Modelle, die Bilder bearbeiten.",
      noneInFilters:
        "Zu diesen Filtern zusammen passt kein Modell. Lass einen davon weg.",
      closest:
        "Kein Modell passt zu jedem Wort von „{{query}}“. Diese passen am besten.",
    },

    fields: {
      query: {
        label: "Suche",
        description:
          "Wörter aus dem Namen, dem Hersteller oder den Fähigkeiten eines Modells, z. B. 'gemini', 'coding', 'uncensored', 'Bildbearbeitung', 'image-to-video'. Gesucht wird nach allen Wörtern, die besten Treffer erscheinen. Leer lassen, um nur nach Typ und Eingabe aufzulisten.",
        placeholder: "z. B. GPT, Gemini, Programmieren…",
      },
      modelType: {
        label: "Typ",
        description:
          "Nach Modelltyp filtern: text, image, video oder audio. Leer lassen für alle Typen.",
        placeholder: "Alle Typen",
      },
      inputType: {
        label: "Eingabe",
        description:
          "Nur Modelle, die diese Art von Eingabe annehmen. Mit dem Typ Bild und der Eingabe Bild erscheinen die Modelle, die ein vorhandenes Bild bearbeiten können.",
        placeholder: "Jede Eingabe",
      },
      contentLevel: {
        label: "Inhaltsstufe",
        description:
          "Nach Inhaltspolitik filtern. Mainstream = Standard-Sicherheitsfilter. Open = weniger Einschränkungen. Uncensored = keine Plattform-Zensur.",
        placeholder: "Alle Stufen",
      },
      intelligence: {
        label: "Intelligenz",
        description:
          "Mindest-Intelligenzstufe. Quick = schnell & effizient. Smart = ausgewogene Qualität. Brilliant = tiefes Reasoning.",
        placeholder: "Alle Stufen",
      },
      page: {
        label: "Seite",
        description:
          "Welche Seite mit 40 Modellen kommen soll, gezählt ab 1. Leer lassen für die erste.",
      },
    },

    response: {
      models: "Modelle",
      totalCount: "Gesamt",
      matchedCount: "Gefunden",
      currentPage: "Seite",
      totalPages: "Seiten",
      hint: "Hinweis",
      model: {
        id: "Modell-ID",
        name: "Name",
        provider: "Anbieter",
        type: "Typ",
        engine: "Sprachmodell der Stimme",
        description: "Beschreibung",
        contextWindow: "Kontext",
        parameterCount: "Parameter",
        intelligence: "Intelligenz",
        content: "Inhalt",
        price: "Preis (Credits)",
        priceUnit: "Preisbasis",
        supportsTools: "Tools",
        utilities: "Fähigkeiten",
        inputs: "Eingaben",
        outputs: "Ausgaben",
        supportedDurations: "Dauern (s)",
        supportedAspectRatios: "Seitenverhältnisse",
        supportedResolutions: "Auflösungen",
        supportedFrameImages: "Einzelbild-Typen",
        generateAudio: "Erzeugt Audio",
        supportedSizes: "Exakte Größen",
        allowedPassthroughParameters: "Zusätzliche Parameter",
      },
    },

    priceUnit: {
      characters:
        "pro {{amount}} Zeichen ({{per1k}} Credits pro 1.000 Zeichen)",
      audioSeconds: "pro {{amount}} Sekunden Audio",
      image: "pro Bild",
      clip: "pro Clip",
      clipSeconds: "pro {{seconds}}-Sekunden-Clip",
      request: "pro Anfrage",
      message:
        "pro Nachricht (ca. {{input}} Eingabe- + {{output}} Ausgabe-Tokens)",
    },
    errors: {
      server: {
        title: "Serverfehler",
        description: "Modellliste konnte nicht abgerufen werden.",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkverbindung fehlgeschlagen.",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten.",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Filterparameter.",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Sie müssen angemeldet sein.",
      },
      forbidden: {
        title: "Verboten",
        description: "Sie haben keine Berechtigung.",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Keine Modelle gefunden.",
      },
      conflict: {
        title: "Konflikt",
        description: "Anforderungskonflikt.",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Sie haben nicht gespeicherte Änderungen.",
      },
    },

    success: {
      title: "Modelle geladen",
      description: "KI-Modellliste erfolgreich abgerufen.",
    },

    browser: {
      subtitle:
        "Alle Modelle der Plattform mit Preis, Kontextfenster und Inhaltsstufe.",
      adminSubtitle:
        "Die aktuellen Modelle mit Preis. Stimmen desselben Sprachmodells teilen sich eine Karte, ältere Versionen stehen unter „Freigegebene Modelle“.",
      voices: "{{count}} Stimmen",
      emptyTitle: "Keine Modelle für diese Filter",
      emptyHint:
        "Wähle einen anderen Typ oder eine andere Inhaltsstufe oder leere die Suche.",
      clearFilters: "Filter zurücksetzen",
      toolCalls: "Tool-Aufrufe",
      context: "{{size}} Kontext",
      supportsTools: "✓ Tools",
      noModels: "Keine Modelle entsprechen deinen Filtern.",
      allLabel: "Alle",
      free: "Kostenlos",
      credits: "~{{cost}} Credits",
      ctx: "Kontext",
    },
  },
};
