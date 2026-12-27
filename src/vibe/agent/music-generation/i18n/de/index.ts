import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  tags: {
    music: "Musik",
    generation: "Generierung",
    ai: "KI",
  },
  post: {
    title: "Musik generieren",
    titleShort: "Musik generieren",
    dynamicTitle: "Musik: {{prompt}}",
    description:
      "Generiere Musik aus einer Textbeschreibung mit KI. Kopiere Dateipfade Zeichen für Zeichen aus einer imageUrl, videoUrl, audioUrl oder fileUrl, die dir gezeigt wurde; tippe oder rekonstruiere nie eine Datei-ID.",
    form: {
      title: "Musikgenerierung",
      description: "Gib eine Beschreibung ein, um Musik zu generieren",
    },
    prompt: {
      label: "Beschreibung",
      description: "Beschreibe die Musik, die du generieren möchtest",
      placeholder:
        "Mitreißende elektronische Musik mit einer eingängigen Melodie...",
    },
    model: {
      label: "Modell",
      description:
        "Musikgenerierungsmodell. Leer lassen, um das konfigurierte Standardmodell zu verwenden.",
    },
    duration: {
      label: "Dauer",
      description: "Länge des generierten Audioclips",
      short: "Kurz (~8 Sek.)",
      medium: "Mittel (~20 Sek.)",
      long: "Lang (~30 Sek.)",
    },
    inputMediaUrl: {
      label: "Referenz-Audio-URL",
      description:
        "Quell-Audio für Stilübertragung oder Remix. Das Modell nutzt dies als Ausgangspunkt.",
      placeholder: "https://beispiel.de/audio.mp3",
    },
    download: "Herunterladen",
    separator: "·",
    backButton: {
      label: "Zurück",
    },
    submitButton: {
      text: "Musik generieren",
      label: "Musik generieren",
      loadingText: "Generiere...",
    },
    response: {
      audioUrl: "URL des generierten Audios",
      creditCost: "Verwendete Credits",
      durationSeconds: "Dauer in Sekunden",
      jobId: "Asynchrone Job-ID",
    },
    errors: {
      promptTooLong:
        "{{model}} nimmt Prompts mit höchstens {{limit}} Zeichen. Deiner hat {{length}}. Kürze ihn oder wähl ein Modell mit höherem Limit.",
      modelNoReferenceAudio:
        "{{model}} nimmt keine Referenzaufnahme an. Lass sie weg oder wähl ein Modell, das eine nutzen kann: {{models}}.",
      referenceUnavailable:
        "Das Referenz-Audio ist nicht verfügbar. Es wurde gelöscht oder gehört zu einem Chat, auf den du keinen Zugriff hast. Nimm Audio aus diesem Chat oder lade es neu hoch.",
      validation_failed: {
        title: "Validierungsfehler",
        description: "Bitte überprüfe deine Beschreibung und Einstellungen",
      },
      network_error: {
        title: "Netzwerkfehler",
        description: "Verbindung zum Musikgenerierungsdienst fehlgeschlagen",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Bitte melde dich an, um Musik zu generieren",
      },
      forbidden: {
        title: "Verboten",
        description: "Du hast keine Berechtigung, diese Funktion zu nutzen",
      },
      not_found: {
        title: "Nicht gefunden",
        description: "Das angeforderte Modell wurde nicht gefunden",
      },
      server_error: {
        title: "Serverfehler",
        description:
          "Ein unerwarteter Fehler ist bei der Musikgenerierung aufgetreten",
      },
      unknown_error: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler ist aufgetreten",
      },
      unsaved_changes: {
        title: "Nicht gespeicherte Änderungen",
        description: "Bitte speichere deine Änderungen, bevor du generierst",
      },
      conflict: {
        title: "Konflikt",
        description: "Bei der Musikgenerierung ist ein Konflikt aufgetreten",
      },
      pickedModelUnavailable:
        "{{model}} kann gerade keine Musik erstellen, weil kein Anbieter dafür verfügbar ist. Diese Modelle können es: {{models}}. Wähle eines und versuch es noch einmal.",
      noModelConfigured:
        "Kein Musikmodell konfiguriert. Lege ein Musikmodell in deinen Favoriten-Einstellungen fest.",
      notAnAudioModel:
        "Das ausgewählte Modell unterstützt keine Musikgenerierung. Bitte wähle ein Musikmodell.",
      notConfigured:
        "{{label}} ist nicht konfiguriert. Füge {{envKey}} zu deiner .env-Datei hinzu. Hol dir deinen Schlüssel unter {{url}}",
      providerUnsupported: "{{label}} wird noch nicht unterstützt",
      insufficientCredits:
        "Nicht genug Credits. Guthaben: {{balance}}, erforderlich: {{minimum}}",
      balanceCheckFailed: "Kontostand konnte nicht geprüft werden",
      unsupportedDuration:
        "Modell {{model}} unterstützt die Dauer {{duration}} nicht. Unterstützte Dauern: {{supported}}",
      generationFailed: "Musikgenerierung fehlgeschlagen",
      providerError:
        "Musikgenerierung fehlgeschlagen: {{error}}. Es wurden keine Credits berechnet.",
      contentRejected:
        "Der Inhaltsfilter des Musikanbieters hat diesen Prompt abgelehnt: {{error}}. Dieses Modell lehnt denselben Prompt erneut ab, schick ihn also nicht unverändert noch einmal. Weniger gefilterte Modelle: {{models}}. Biete eines davon an oder formuliere den Prompt um. Es wurden keine Credits berechnet.",
      contentRejectedNoAlternative:
        "Der Inhaltsfilter des Musikanbieters hat diesen Prompt abgelehnt: {{error}}. Dieses Modell lehnt denselben Prompt erneut ab, schick ihn also nicht unverändert noch einmal. Formuliere den Prompt um. Es wurden keine Credits berechnet.",
      providerAccountUnavailable:
        "Dieses Modell ist gerade nicht verfügbar, weil bei uns etwas hakt. Wähle ein anderes Modell oder versuch es später noch einmal. Es wurden keine Credits berechnet.",
      providerOutage:
        "Ein Dienstfehler hat die Musikgenerierung unterbrochen: {{error}}. Es wurden keine Credits berechnet.",
      moderationFlag: "Der Anbieter hat den Inhalt markiert.",
      noAudioUrl: "Kein Audio-URL vom Anbieter zurückgegeben",
      creditsFailed:
        "Credits für Musikgenerierung konnten nicht abgezogen werden",
      apiKeyNotConfigured: "API-Schlüssel nicht konfiguriert",
      externalServiceError: "Externer Dienst-Fehler: {{message}}",
      requestAborted: "Anfrage wurde abgebrochen",
      requestTimedOut: "Zeitüberschreitung bei der Musikgenerierung",
      requestFailed: "Anfrage fehlgeschlagen: {{message}}",
      pollFailed: "Abfrage fehlgeschlagen mit Status {{status}}",
    },
    success: {
      title: "Musik generiert",
      description: "Deine Musik wurde erfolgreich generiert",
    },
  },
  models: {
    names: {
      MUSICGEN_STEREO: "MusicGen Stereo",
      MUSIC_GEN: "ModelsLab Music Gen",
      ELEVENLABS_MUSIC: "ElevenLabs Music",
      CASSETTE_MUSIC: "CassetteAI Music",
      SONAUTO_SONG: "Sonauto Song",
      LYRIA_3: "Lyria 3",
      LYRIA_3_PRO_PREVIEW: "Lyria 3 Pro Vorschau",
      LYRIA_3_CLIP_PREVIEW: "Lyria 3 Clip Vorschau",
    },
  },
};
