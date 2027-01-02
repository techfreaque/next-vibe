import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    generation: "Generierung",
    ai: "KI",
  },
  post: {
    capabilities: {
      textOnly: "Nur Text",
      startFrame: "Startbild",
      startEndFrame: "Start- und Endbild",
      startFrameRequired: "Startbild nötig",
      guideImages: "Vorlagebilder",
      sourceVideo: "Bearbeitet ein Video",
      audio: "Tonspur",
      maxSeconds: "Bis {{seconds}} s",
      uncensored: "Unzensiert",
      open: "Leichte Moderation",
      mainstream: "Moderiert",
      removeFrames: "Bilder entfernen",
      textOnlyWithImage:
        "{{model}} nimmt nur Text an. Entferne das Bild oder wähle ein Modell mit Startbild.",
      noEndFrameWithImage:
        "{{model}} nimmt kein Endbild an. Entferne es oder wähle ein Modell mit Start- und Endbild.",
    },
    title: "Video generieren",
    titleShort: "Video generieren",
    dynamicTitle: "Video: {{prompt}}",
    description:
      "Erstelle aus einer Beschreibung oder Vorlage ein neues Video oder schneide und verbinde hochgeladene Clips mit trim_video und concat_video.",
    form: {
      title: "Videogenerierung",
      description: "Gib eine Beschreibung ein, um ein Video zu generieren",
    },
    prompt: {
      label: "Beschreibung",
      description: "Beschreibe das Video, das du generieren möchtest",
      placeholder:
        "Eine kinematografische Aufnahme eines Bergsees bei Sonnenuntergang...",
    },
    model: {
      label: "Modell",
      description:
        "Videogenerierungsmodell. Leer lassen, um das konfigurierte Standardmodell zu verwenden.",
    },
    duration: {
      label: "Dauer",
      description: "Länge des generierten Videoclips",
      short: "Kurz (~5 Sek.)",
      medium: "Mittel (~10 Sek.)",
      long: "Lang (~15 Sek.)",
    },
    aspectRatio: {
      label: "Seitenverhältnis",
      description:
        'Seitenverhältnis des Ausgabevideos. Leer lassen für den gespeicherten Studio-Standard; "auto" schickt keins, dann entscheidet das Modell.',
    },
    resolution: {
      label: "Auflösung",
      description: "Auflösung des Ausgabevideos",
    },
    frameReferences: {
      label: "Frame-Referenzen",
      description:
        "Jede Referenz hat die Form { url, role }. Gib direkte Mediendatei-URLs, Chat-Anhangspfade oder Cortex-Upload-Pfade an, keine Webseiten-Links. Kopiere die vollständige URL oder den Pfad wörtlich: Ein bloßer Dateiname ist kein Link. Verwende für das Anfangsbild ('first') oder das Schlussbild ('last') eine Bild-URL. Die unterstützten Bildtypen findest du in models (modelType=video) unter supportedFrameImages. Ein Bild, eine Audiodatei oder ein Video kann mit 'reference' oder ohne Rolle als Vorlage dienen. Bei Audio- und Videovorlagen muss unter inputs für das gewählte Modell 'audio' oder 'video' stehen.",
      placeholder: "https://beispiel.de/erster-frame.jpg",
    },
    negativePrompt: {
      label: "Negativer Prompt",
      description: "Beschreibe, was das Video nicht enthalten soll.",
      placeholder: "unscharf, schlechte Qualität, verzerrt...",
    },

    download: "Herunterladen",
    generatingNote: "Videogenerierung kann 1–3 Minuten dauern",
    backButton: {
      label: "Zurück",
    },
    submitButton: {
      text: "Video generieren",
      label: "Video generieren",
      loadingText: "Generiere...",
    },
    response: {
      videoUrl: "URL des generierten Videos",
      creditCost: "Verwendete Credits",
      durationSeconds: "Dauer in Sekunden",
      jobId: "Asynchrone Job-ID",
    },
    errors: {
      promptTooLong:
        "{{model}} nimmt Prompts mit höchstens {{limit}} Zeichen. Deiner hat {{length}}. Kürze ihn oder wähl ein Modell mit höherem Limit.",
      referenceNotImage:
        "Der Link auf {{host}} führt zu einer Webseite, nicht zu einer Bilddatei. Nimm einen direkten Bildlink (Rechtsklick aufs Bild, Bildadresse kopieren) oder lade das Bild hoch.",
      referenceUnreachable:
        "Der Bildlink auf {{host}} lädt nicht (HTTP {{status}}). Prüfe den Link oder lade das Bild direkt hoch. Dir wurde nichts berechnet.",
      modelDiscontinued:
        "{{model}} wurde vom Anbieter eingestellt und generiert nicht mehr. Wähle ein anderes Videomodell. Dir wurde nichts berechnet.",
      referenceStagingFailed:
        "Der Videoanbieter konnte das Eingabebild nicht annehmen. Versuch es nochmal oder wähle ein anderes Videomodell. Dir wurde nichts berechnet.",
      referenceUnavailable:
        "Das Eingabebild ist nicht verfügbar. Es wurde gelöscht oder gehört zu einem Chat, auf den du keinen Zugriff hast. Nimm ein Bild aus diesem Chat oder lade es neu hoch.",
      validation_failed: {
        title: "Validierungsfehler",
        description: "Bitte überprüfe deine Beschreibung und Einstellungen",
      },
      network_error: {
        title: "Netzwerkfehler",
        description: "Verbindung zum Videogenerierungsdienst fehlgeschlagen",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Bitte melde dich an, um Videos zu generieren",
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
          "Ein unerwarteter Fehler ist bei der Videogenerierung aufgetreten",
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
        description:
          "Der Preis für das Video hat sich geändert. Lade die Seite neu und prüfe den aktuellen Preis, bevor du das Video erstellst. Es wurden keine Credits abgebucht.",
      },
      notAVideoModel:
        "Das ausgewählte Modell unterstützt keine Videogenerierung. Bitte wähle ein Videomodell.",
      notConfigured:
        "{{label}} ist nicht konfiguriert. Füge {{envKey}} zu deiner .env-Datei hinzu. Hol dir deinen Schlüssel unter {{url}}",
      providerUnsupported: "{{label}} wird noch nicht unterstützt",
      modelUnavailable:
        "Dieses Modell ist vorübergehend nicht verfügbar. Wähle ein anderes.",
      insufficientCredits:
        "Nicht genug Credits. Guthaben: {{balance}}, erforderlich: {{minimum}}",
      balanceCheckFailed: "Kontostand konnte nicht geprüft werden",
      unsupportedDuration:
        "Modell {{model}} unterstützt die Dauer {{duration}} nicht. Unterstützte Dauern: {{supported}}",
      unsupportedAspectRatio:
        "Modell {{model}} unterstützt das Seitenverhältnis {{aspectRatio}} nicht. Unterstützte Verhältnisse: {{supported}}",
      unsupportedResolution:
        "Modell {{model}} unterstützt die Auflösung {{resolution}} nicht. Unterstützte Auflösungen: {{supported}}",
      generationFailed: "Videogenerierung fehlgeschlagen: {{error}}",
      providerError: "Anbieter-Fehler: {{error}}",
      noVideoUrl: "Kein Video-URL vom Anbieter zurückgegeben",
      generationFailedUnknown:
        "Videogenerierung fehlgeschlagen – der Anbieter nannte keinen Grund",
      providerErrorUnknown: "Anbieter meldete einen Fehler ohne Fehlermeldung",
      nonJsonResponse:
        "Video-Anbieter lieferte keine JSON-Antwort (HTTP {{status}}): {{body}}",
      providerHttpError:
        "Video-Anbieter antwortete mit HTTP {{status}}: {{body}}",
      jobFailedStatus: "Video-Auftrag endete mit Status: {{status}}",
      requestAborted: "Videogenerierung abgebrochen",
      requestTimedOut: "Zeitüberschreitung bei der Videogenerierung",
      providerPolicyRefused:
        "Der Videoanbieter hat die Anfrage wegen seiner Inhaltsrichtlinien abgelehnt. Es wurden keine Credits abgebucht.",
      looserModels:
        "{{refusal}} Modelle mit lockereren Inhaltsregeln: {{models}}.",
      providerPolicyRefusedTool:
        "Der Videoanbieter hat die Anfrage wegen seiner Inhaltsrichtlinien abgelehnt. Es wurden keine Credits abgebucht. Nenne den Grund für die Ablehnung. Frag, was geändert werden soll, bevor du es erneut versuchst.",
      contentRejected:
        "Der Inhaltsfilter des Videoanbieters hat diesen Prompt abgelehnt: {{error}}. Dieses Modell lehnt denselben Prompt erneut ab, schick ihn also nicht unverändert noch einmal. Auch eine mitgeschickte Referenzdatei kann der Grund sein, dann hilft ein neuer Prompt allein nicht. Modelle mit lockereren Inhaltsregeln: {{models}}. Biete eines davon an oder formuliere den Prompt um. Es wurden keine Credits berechnet.",
      contentRejectedNoAlternative:
        "Der Inhaltsfilter des Videoanbieters hat diesen Prompt abgelehnt: {{error}}. Dieses Modell lehnt denselben Prompt erneut ab, schick ihn also nicht unverändert noch einmal. Auch eine mitgeschickte Referenzdatei kann der Grund sein, dann hilft ein neuer Prompt allein nicht. Formuliere den Prompt einmal um. Lehnt das Modell wieder ab, nimm eine andere Referenzdatei oder ein anderes Modell, statt es weiter zu versuchen. Es wurden keine Credits berechnet.",
      providerAccountUnavailable:
        "Dieses Modell ist gerade nicht verfügbar, weil bei uns etwas hakt. Wähle ein anderes Modell oder versuch es später noch einmal. Es wurden keine Credits berechnet.",
      providerOutage:
        "Der Videoanbieter ist gerade gestört oder überlastet: {{error}}. Das ist eine Störung, keine Ablehnung. Versuch es in einer Minute erneut oder wähle ein anderes Modell. Es wurden keine Credits berechnet.",
      consentRequired:
        "Der Videoanbieter verlangt eine Einwilligung für echte Gesichter im Eingabebild: {{error}}. Nimm ein Bild ohne echtes Gesicht oder wähle ein anderes Videomodell. Es wurden keine Credits berechnet.",
      storageFailed:
        "Das Video wurde erzeugt, ließ sich aber nicht speichern. Es wurden keine Credits berechnet. Versuch es erneut.",
      creditsFailed:
        "Credits für Videogenerierung konnten nicht abgezogen werden",
      referenceImagesUnsupported:
        "{{model}} nimmt genau ein Bild an, und zwar als erstes Bild des Clips. Schick ein einzelnes Bild oder wähl ein Videomodell, das mehrere verarbeitet. Dir wurde nichts berechnet.",
      audioReferenceUnsupported:
        "{{model}} kann keine Audiodatei als Vorlage verwenden. Prüfe inputs in models (modelType=video) und wähle ein Modell mit 'audio' oder entferne die Audiodatei. Dir wurde nichts berechnet.",
      videoReferenceUnsupported:
        "{{model}} kann kein Video als Vorlage verwenden. Prüfe inputs in models (modelType=video) und wähle ein Modell mit 'video' oder entferne die Videovorlage. Dir wurde nichts berechnet.",
      imageRequiredForModel:
        "{{model}} animiert ein Bild. Füge ein Startbild hinzu und generiere dann erneut.",
      inputMediaRequired:
        "Dieses Modell benötigt eine Bild-URL. Füge einen Bildlink ein, der animiert werden soll.",
      imageInputUnsupported:
        "Das Videomodell {{model}} hat das Eingabebild abgelehnt. Wähle ein Modell mit Startbild-Unterstützung (der model-Parameter von generate_video zeigt, was jedes Modell annimmt), oder lass das Bild weg.",
      modelTextOnly:
        "{{model}} nimmt nur Text an, kein Startbild. Modelle mit Startbild: {{models}}. Lass das Bild weg oder nimm eines davon. Es wurde nichts abgebucht.",
      modelNoEndFrame:
        "{{model}} nimmt ein Startbild an, aber kein Endbild. Modelle mit Start- und Endbild: {{models}}. Lass das Endbild weg oder nimm eines davon. Es wurde nichts abgebucht.",
    },
    success: {
      title: "Video generiert",
      description: "Dein Video wurde erfolgreich generiert",
    },
  },
};
