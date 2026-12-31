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
      "Alle KI-Modelle durchsuchen. Nach Typ (text/image/video/audio), Inhaltsstufe, Intelligenz filtern. Für Videomodelle: supportedDurations = gültige Cliplängen in Sekunden, supportedAspectRatios = gültige Seitenverhältnisse, supportedFrameImages = akzeptierte Frame-Eingaben (first_frame = Bild-zu-Video, last_frame = Animation zu einem Endbild), allowedPassthroughParameters = weitere Optionen (z.B. negative_prompt, cfg_scale), generateAudio = Modell erzeugt Audio im Video. Model-ID als model-Parameter bei generate_video übergeben. Alle Treffer kommen in einer Antwort, es gibt keine weiteren Seiten.",
    dynamicTitle: "{{count}} Modelle",

    fields: {
      query: {
        label: "Suche",
        description:
          "Modelle nach Name, Anbieter oder Fähigkeit filtern (z.B. 'coding', 'uncensored', 'image').",
        placeholder: "z.B. GPT, Gemini, coding…",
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
        placeholder: "Alle Inhaltsstufen",
      },
      intelligence: {
        label: "Intelligenz",
        description:
          "Mindest-Intelligenzstufe. Quick = schnell & effizient. Smart = ausgewogene Qualität. Brilliant = tiefes Reasoning.",
        placeholder: "Beliebige Intelligenz",
      },
      page: {
        label: "Seite",
        description: "Seitennummer für die Paginierung (beginnt bei 1).",
      },
      pageSize: {
        label: "Seitengröße",
        description: "Anzahl der Modelle pro Seite (Standard 50, max 200).",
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
