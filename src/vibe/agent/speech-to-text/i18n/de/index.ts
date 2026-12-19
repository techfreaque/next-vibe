/**
 * Speech-to-Text German translations
 */

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agent",

  hotkey: {
    post: {
      title: "Sprache-zu-Text-Hotkey",
      titleShort: "STT-Hotkey",
      description:
        "Audio aufnehmen und transkribieren mit automatischer Texteinfügung",
      form: {
        title: "Hotkey-Konfiguration",
        description: "Sprache-zu-Text-Hotkey-Einstellungen konfigurieren",
      },
      action: {
        label: "Aktion",
        description: "Auszuführende Aktion (start/stop/toggle)",
      },
      provider: {
        label: "Anbieter",
        description: "KI-Anbieter für Transkription",
      },
      language: {
        label: "Sprache",
        description: "Sprache der Audiodatei",
      },
      insertPrefix: {
        label: "Präfix einfügen",
        description: "Text, der vor der Transkription eingefügt werden soll",
        placeholder: "z.B. '> '",
      },
      insertSuffix: {
        label: "Suffix einfügen",
        description: "Text, der nach der Transkription eingefügt werden soll",
        placeholder: "z.B. ' '",
      },
      response: {
        title: "Ergebnis",
        description: "Aufnahme- und Transkriptionsergebnis",
        success: "Erfolg",
        status: "Status",
        message: "Nachricht",
        text: "Transkribierter Text",
        recordingDuration: "Aufnahmedauer (ms)",
      },
      errors: {
        unauthorized: {
          title: "Nicht autorisiert",
          description:
            "Sie müssen angemeldet sein, um diese Funktion zu nutzen",
        },
        validation: {
          title: "Validierungsfehler",
          description: "Ungültige Anforderungsparameter",
        },
        server: {
          title: "Serverfehler",
          description: "Fehler beim Verarbeiten der Aufnahme",
        },
        conflict: {
          title: "Konflikt",
          description: "Aufnahme läuft bereits",
        },
        forbidden: {
          title: "Verboten",
          description: "Sie haben keine Berechtigung, diese Funktion zu nutzen",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Verbindung zum Transkriptionsdienst fehlgeschlagen",
        },
        notFound: {
          title: "Nicht gefunden",
          description: "Sitzung nicht gefunden",
        },
        unsaved: {
          title: "Nicht gespeicherte Änderungen",
          description: "Aufnahme läuft",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
        dependenciesMissing:
          "Erforderliche Abhängigkeiten nicht verfügbar: {{missing}}. {{recommendations}}",
        invalidAction: "Ungültige Aktion: {{action}}",
        noActionProvided: "Keine Aktion angegeben",
        actionFailed: "Fehler beim Ausführen der Aktion: {{error}}",
        alreadyRecording: "Aufnahme läuft bereits",
        notRecording: "Keine Aufnahme läuft",
      },
      success: {
        title: "Erfolg",
        description: "Vorgang erfolgreich abgeschlossen",
      },
    },
    tags: {
      ai: "KI",
      transcription: "Transkription",
      speech: "Sprache",
      hotkey: "Hotkey",
      cli: "CLI",
    },
    platforms: {
      macos: "macOS",
      linuxWayland: "Linux (Wayland)",
      linuxX11: "Linux (X11)",
      windows: "Windows",
    },
    status: {
      idle: "Leerlauf",
      recording: "Aufnahme",
      processing: "Verarbeitung",
      completed: "Abgeschlossen",
      error: "Fehler",
    },
    actions: {
      start: "Aufnahme starten",
      stop: "Aufnahme stoppen",
      toggle: "Aufnahme umschalten",
      status: "Status prüfen",
    },
    recorderBackends: {
      ffmpegAvfoundation: "FFmpeg (AVFoundation)",
      ffmpegPulse: "FFmpeg (PulseAudio)",
      ffmpegAlsa: "FFmpeg (ALSA)",
      ffmpegDshow: "FFmpeg (DirectShow)",
      wfRecorder: "wf-recorder",
      arecord: "arecord",
    },
    typerBackends: {
      applescript: "AppleScript",
      wtype: "wtype",
      xdotool: "xdotool",
      wlClipboard: "wl-clipboard",
      xclip: "xclip",
      powershell: "PowerShell",
    },
  },
  post: {
    download: "Herunterladen",
    title: "Sprache zu Text",
    titleShort: "Sprache zu Text",
    dynamicTitle: "Transkript: {{text}}",
    description:
      "Audio per KI in Text umwandeln. Abrechnung pro Sekunde zum Preis des gewählten Modells",
    form: {
      title: "Audio-Transkription",
      description:
        "Audiodatei zum Transkribieren hochladen. Abrechnung pro Sekunde zum Preis des gewählten Modells",
    },
    fileUpload: {
      title: "Audiodatei-Upload",
      description: "Laden Sie Ihre Audiodatei zur Transkription hoch",
    },
    audio: {
      label: "Audiodatei",
      description: "Zu transkribierende Audiodatei (MP3, WAV, WebM usw.)",
      validation: {
        maxSize: "Dateigröße muss unter 25 MB liegen",
        audioOnly: "Bitte laden Sie eine Audio- oder Videodatei hoch",
      },
    },
    model: {
      label: "Modell",
      description: "Transkriptionsmodell",
    },
    provider: {
      label: "Anbieter",
      description: "KI-Anbieter für Transkription",
    },
    language: {
      label: "Sprache der Aufnahme",
      description:
        "Wähle die Sprache der Aufnahme und, falls bekannt, ihre regionale Variante.",
      defaultOption: "Oberflächensprache verwenden",
      autoOption: "Automatisch erkennen",
    },
    response: {
      title: "Transkriptionsergebnis",
      description: "Der transkribierte Text aus Ihrer Audiodatei",
      success: "Erfolg",
      text: "Transkribierter Text",
      provider: "Verwendeter Anbieter",
      confidence: "Konfidenzwert",
      modelUsed: "Verwendetes Modell",
      creditCost: "Verwendete Credits",
    },
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Sie müssen angemeldet sein, um diese Funktion zu nutzen",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Die Audiodatei oder Parameter sind ungültig",
      },
      server: {
        title: "Serverfehler",
        description: "Fehler beim Verarbeiten der Transkription",
      },
      apiKeyMissing: "Eden AI API-Schlüssel ist nicht konfiguriert",
      transcriptionFailed: "Transkription fehlgeschlagen: {{error}}",
      noSttProvider: "Kein Spracherkennungs-Anbieter verfügbar",
      unsupportedProvider:
        "Nicht unterstützter Spracherkennungs-Anbieter: {{provider}}",
      providerUnavailable:
        "Die Transkription ist gerade nicht verfügbar. Versuch es in Kürze noch einmal.",
      unsupportedLanguage:
        "Kein verfügbares Modell kann diese Sprache transkribieren.",
      modelLanguageMismatch:
        "{{model}} kann {{language}} nicht transkribieren. Diese Modelle können es: {{models}}.",
      modelLanguageNoAlternative:
        "{{model}} kann {{language}} nicht transkribieren, und hier gibt es kein Modell dafür.",
      pickedModelUnavailable:
        "{{model}} kann gerade nicht transkribieren, weil kein Anbieter dafür verfügbar ist. Diese Modelle können es: {{models}}. Wähle eines und versuch es noch einmal.",
      noSttProviderConfigured:
        "Kein Spracherkennungs-Anbieter konfiguriert. Hinterlege OPENAI_API_KEY, EDEN_AI_API_KEY oder DEEPGRAM_API_KEY oder verbinde einen System-Inferenzanbieter.",
      notConfigured:
        "{{label}} ist nicht konfiguriert. Füge {{envKey}} zu deiner .env-Datei hinzu. Hol dir deinen Schlüssel unter {{url}}",
      audioTooShort:
        "Aufnahme zu kurz. Halte die Taste länger gedrückt und sprich deutlich.",
      audioRejected:
        "Diese Aufnahme war nicht auswertbar. Sag es bitte noch einmal.",
      audioEcho:
        "Das Mikro hat unsere eigene Antwort aufgenommen. Sag deine Antwort bitte noch einmal.",
      noAudioFile: "Keine Audiodatei bereitgestellt",
      internalError: "Interner Serverfehler",
      noPublicId: "Keine öffentliche ID erhalten",
      pollFailed: "Fehler beim Abrufen der Transkriptionsergebnisse",
      failed: "Transkription fehlgeschlagen",
      timeout: "Transkriptions-Zeitüberschreitung",
      creditsFailed: "Fehler beim Abziehen der Credits: {{error}}",
      providerError:
        "Fehler beim Transkriptionsdienst. Bitte versuchen Sie es erneut oder kontaktieren Sie den Support, wenn das Problem weiterhin besteht.",
      balanceCheckFailed:
        "Ihr Guthaben konnte nicht überprüft werden. Bitte versuchen Sie es erneut",
      insufficientCredits:
        "Dein Guthaben reicht bei diesem Tarif für {{minutes}} Min. Audio. Kürze die Aufnahme oder kaufe Guthaben, um fortzufahren.",
      durationUnavailable:
        "Die Länge dieser Audiodatei ließ sich nicht ermitteln. Versuche es mit einer anderen Aufnahme oder exportiere sie als MP3 oder WAV.",
    },
    success: {
      title: "Erfolg",
      description: "Audio erfolgreich transkribiert",
      transcriptionComplete: "Transkription erfolgreich abgeschlossen",
      transcribing: "Transkribierung…",
    },
  },
  providers: {
    openai: "OpenAI Whisper",
    assemblyai: "AssemblyAI",
    deepgram: "Deepgram",
    google: "Google Speech-to-Text",
    amazon: "Amazon Transcribe",
    microsoft: "Microsoft Azure",
    ibm: "IBM Watson",
    rev: "Rev.ai",
  },
  languages: {
    en: "Englisch",
    de: "Deutsch",
    pl: "Polnisch",
    es: "Spanisch",
    sk: "Slowakisch",
    hi: "Hindi",
    pt: "Portugiesisch",
    id: "Indonesisch",
    fr: "Französisch",
    it: "Italienisch",
  },
  models: {
    descriptions: {
      qwen3Asr:
        "Qwen3 ASR transkribiert 30 Sprachen und 22 chinesische Dialekte.",
      parakeetV3:
        "Transkribiere 25 europäische Sprachen mit automatischer Spracherkennung und Zeichensetzung.",
      cohereTranscribe2Nano:
        "Coheres kompaktes Sprachmodell verschriftlicht Aufnahmen in 14 Sprachen.",
      cohereTranscribe2:
        "Coheres größeres Sprachmodell verschriftlicht Aufnahmen in 14 Sprachen.",
      geminiTranscribe1:
        "Google Gemini verschriftlicht Sprachaufnahmen in bis zu 93 Sprachen.",
      nemotron35Transcribe:
        "NVIDIA Nemotron transkribiert bis zu eine Stunde Audio in 40 Sprachen.",
      openaiWhisper:
        "OpenAI Whisper - Spracherkennung auf Spitzenniveau für 99 Sprachen",
      deepgramNova3:
        "Deepgram-Transkription über Eden AI mit regionaler Spracherkennung für Portugiesisch.",
      deepgramNova2:
        "Deepgram Nova-2 - Schnelle, präzise Transkription, robust gegen Störgeräusche",
      whisperLargeV3:
        "Whisper Large V3 ist ein Spracherkennungsmodell von OpenAI mit offenen Gewichten. Es unterstützt 99 Sprachen.",
      voxtralSmall:
        "Voxtral Small von Mistral wandelt Sprachaufnahmen in Text um.",
      voxtralMini:
        "Voxtral Mini Transcribe - Mistral-Transkription mit Sprechertrennung und Segment-Zeitstempeln, bis zu 10 Minuten.",
      nemotronAsr:
        "Nemotron ASR - offene mehrsprachige Spracherkennung von NVIDIA, 40 Sprachvarianten, geringe Latenz.",
      gpt4oMiniTranscribe:
        "GPT-4o Mini Transcribe - Niedrigere Wortfehlerrate als Whisper, bessere Spracherkennung.",
    },
  },
};

export default translations;
