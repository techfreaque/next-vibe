// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/de";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Bild",
    generation: "Generierung",
    ai: "KI",
  },
  post: {
    refusalRetry: {
      action: "Mit einem unzensierten Modell versuchen",
      running: "{{model}} erstellt das Bild...",
      usedModel: "Verwendetes Modell: {{model}}",
      cancel: "Abbrechen",
    },
    title: "Bild generieren",
    titleShort: "Bild generieren",
    dynamicTitle: "Bild: {{prompt}}",
    description:
      "Erstelle aus einer Beschreibung ein neues Bild, bearbeite mit einem passenden Modell ein bereitgestelltes Bild oder schneide ein hochgeladenes Bild mit crop_image zu.",
    form: {
      title: "Bildgenerierung",
      description: "Gib eine Beschreibung ein, um ein Bild zu generieren",
    },
    prompt: {
      label: "Beschreibung",
      description: "Beschreibe das Bild, das du generieren möchtest",
      placeholder: "Ein Sonnenuntergang über einem Bergsee, fotorealistisch...",
    },
    model: {
      label: "Modell",
      description:
        "Bildgenerierungsmodell. Leer lassen, um das konfigurierte Standardmodell zu verwenden.",
    },
    approxCost: "~Credits",
    size: {
      label: "Größe",
      description: "Wähle die Ausgabebildgröße",
      square1024: "Quadrat (1024×1024)",
      landscape1792: "Querformat (1792×1024)",
      portrait1792: "Hochformat (1024×1792)",
    },
    quality: {
      label: "Qualität",
      description: "Wähle die Ausgabebildqualität",
      standard: "Standard",
      hd: "HD",
    },
    aspectRatio: {
      label: "Seitenverhältnis",
      description:
        'Seitenverhältnis des Bildes: 16:9 oder 21:9 Querformat, 9:16 Hochformat, 4:3, 3:4, 3:2, 2:3, 1:1. Leer lassen für den gespeicherten Studio-Standard des Nutzers; "auto" schickt kein Format, dann entscheidet das Modell. Jedes Modell bekommt das nächstliegende Format, das es kann; das Ergebnis nennt die echte Breite, Höhe und das echte Format. Qwen Edit übernimmt beim Bearbeiten einer Vorlage immer deren Format und ignoriert diesen Wert, dort also leer lassen.',
    },
    inputMediaUrl: {
      label: "Referenzbild-URL",
      description:
        "Optionale direkte Bilddatei-URL (PNG, JPEG, WebP oder GIF), Chat-Anhangspfad oder Cortex-Upload-Pfad zum Bearbeiten oder Umgestalten eines vorhandenen Bildes. Gib eine direkte Bilddatei an, keinen Webseiten-Link. Kopiere die vollständige URL oder den vollständigen Pfad unverändert: ein bloßer Dateiname allein ist kein Link. Bei reiner Text-zu-Bild-Generierung leer lassen und niemals eine Platzhalter-URL erfinden. Funktioniert nur mit Modellen, die Bildeingaben unterstützen.",
      placeholder: "https://beispiel.de/bild.jpg",
    },
    download: "Herunterladen",
    slowProvider:
      "{{vendor}} braucht gerade länger als sonst. Dein Bild steht dort noch in der Warteschlange und erscheint hier, sobald es fertig ist.",
    dimensionSeparator: "×",
    backButton: {
      label: "Zurück",
    },
    format: {
      label: "Format",
      square: "Quadrat",
      landscape: "Querformat",
      portrait: "Hochformat",
      wide: "Breitbild",
    },
    moreOptions: "Weitere Optionen",
    availableBalance: "Guthaben: {{count}} Credits",
    enterPromptReason: "Gib einen Prompt ein, um ein Bild zu erzeugen.",
    submitButton: {
      text: "Bild generieren",
      label: "Bild generieren",
      withCost: "Bild generieren · {{cost}}",
      loadingText: "Generiere...",
    },
    response: {
      imageUrl: "URL des generierten Bildes",
      creditCost: "Verwendete Credits",
      jobId: "Asynchrone Job-ID",
      width: "Breite (px)",
      height: "Höhe (px)",
      outputAspectRatio: "Seitenverhältnis",
      slowProvider: "Langsamer Anbieter",
    },
    errors: {
      unknownModelId:
        "Die Bildmodell-ID ist unbekannt. Rufe models mit modelType=image auf und übernimm das Feld id des gewählten Modells unverändert in model. Für eine Bildbearbeitung setze zusätzlich inputType=image: Dann erscheinen nur Modelle, die ein Bild annehmen. Falls noch kein passendes Modell gewählt wurde, frage vor einem neuen Versuch nach.",
      closestModelIds: "Ähnliche IDs: {{ids}}.",
      promptTooLong:
        "{{model}} nimmt Prompts mit höchstens {{limit}} Zeichen. Deiner hat {{length}}. Kürze ihn oder wähl ein Modell mit höherem Limit.",
      venicePromptTooLong:
        "Kürze die Bildbeschreibung für Venice von {{length}} auf höchstens {{limit}} Zeichen.",
      referenceAspectRatio:
        "Das Referenzbild ist ein {{shape}}-Streifen ({{width}}×{{height}} px). {{model}} nimmt nur Bilder zwischen {{min}} und {{max}}. Schneide es zu oder nimm ein weniger extremes Bild.",
      referenceTooSmall:
        "Das Referenzbild hat nur {{width}}×{{height}} px. {{model}} braucht mindestens {{minSide}} px pro Seite. Nimm ein größeres Bild.",
      referenceTooFewPixels:
        "Das Referenzbild hat nur {{width}}×{{height}} px. {{model}} braucht insgesamt mindestens {{minPixels}} Pixel. Nimm ein größeres Bild.",
      referenceTooLarge:
        "Das Referenzbild hat {{width}}×{{height}} px, mehr als die {{maxMegapixels}} Megapixel, die {{model}} annimmt. Verkleinere es oder nimm ein kleineres Bild.",
      providerRejectedInput:
        "Der Bildanbieter hat eine Eingabe dieser Anfrage als ungültig abgelehnt (HTTP {{status}}). Es wurde nichts berechnet. Nimm ein anderes Referenzbild oder ein anderes Modell.",
      referenceNotImage:
        "Der Link auf {{host}} führt zu einer Webseite, nicht zu einer Bilddatei. Nimm einen direkten Bildlink (Rechtsklick aufs Bild, Bildadresse kopieren) oder lade das Bild hoch.",
      referenceUnreachable:
        "Der Bildlink auf {{host}} lädt nicht (HTTP {{status}}). Prüfe den Link oder lade das Bild direkt hoch. Dir wurde nichts berechnet.",
      referenceUnavailable:
        "Das Referenzbild ist nicht verfügbar. Es wurde gelöscht oder gehört zu einem Chat, auf den du keinen Zugriff hast. Nimm ein Bild aus diesem Chat oder lade es neu hoch.",
      referenceFileTooLarge:
        "Das Referenzbild hat {{sizeMb}} MB. {{model}}, der Anbieter dieses Modells, nimmt Referenzdateien bis {{maxMb}} MB an. Es wurde nichts berechnet. Speichere es als JPEG oder nimm ein kleineres Bild.",
      referenceUnreadable:
        "{{model}} kann dieses Referenzbild nicht lesen. Es wurde nichts berechnet. Speichere es als PNG oder JPEG und lade es neu hoch, oder nimm ein anderes Modell.",
      validation_failed: {
        title: "Validierungsfehler",
        description: "Bitte überprüfe deine Beschreibung und Einstellungen",
      },
      network_error: {
        title: "Netzwerkfehler",
        description: "Verbindung zum Bildgenerierungsdienst fehlgeschlagen",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Bitte melde dich an, um Bilder zu generieren",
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
          "Ein unerwarteter Fehler ist bei der Bildgenerierung aufgetreten",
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
        description: "Bei der Bildgenerierung ist ein Konflikt aufgetreten",
      },
      notAnImageModel:
        "Das ausgewählte Modell unterstützt keine Bildgenerierung. Bitte wähle ein Bildmodell.",
      notConfigured:
        "{{label}} ist nicht konfiguriert. Füge {{envKey}} zu deiner .env-Datei hinzu. Hol dir deinen Schlüssel unter {{url}}",
      providerUnavailable:
        "{{label}} ist derzeit nicht verfügbar. Wähle unter {{url}} ein anderes Modell",
      insufficientCredits:
        "Nicht genug Credits. Guthaben: {{balance}}, erforderlich: {{minimum}}",
      balanceCheckFailed: "Kontostand konnte nicht geprüft werden",
      unsupportedSize:
        "Modell {{model}} unterstützt die Größe {{size}} nicht. Unterstützte Größen: {{supported}}",
      unsupportedQuality:
        "Modell {{model}} unterstützt die Qualität {{quality}} nicht. Unterstützte Qualitäten: {{supported}}",
      unsupportedAspectRatio:
        "Modell {{model}} unterstützt das Seitenverhältnis {{aspectRatio}} nicht. Unterstützte Verhältnisse: {{supported}}",
      modelNoReferenceImage:
        "{{model}} unterstützt keine Referenzbilder. Wähle ein Modell für dein Bild: {{models}}.",
      noImageReferenceModel:
        "{{model}} unterstützt keine Referenzbilder. Hier ist derzeit kein Modell verfügbar, das ein Referenzbild verwenden kann.",
      referenceEditPrice: "{{credits}} Credits bei Standardeinstellungen",
      referenceEditEstimate:
        "etwa {{credits}} Credits, abhängig von den verwendeten Tokens",
      generationFailed: "Bildgenerierung fehlgeschlagen",
      generationFailedWithReason: "Bildgenerierung fehlgeschlagen: {{error}}",
      contentRejected:
        "Der Inhaltsfilter des Bildanbieters hat diesen Prompt abgelehnt: {{error}}. Dieses Modell lehnt denselben Prompt erneut ab, schick ihn also nicht unverändert noch einmal. Auch eine mitgeschickte Referenzdatei kann der Grund sein, dann hilft ein neuer Prompt allein nicht. Modelle mit lockereren Inhaltsregeln: {{models}}. Biete eines davon an oder formuliere den Prompt um. Es wurden keine Credits berechnet.",
      contentRejectedNoAlternative:
        "Der Inhaltsfilter des Bildanbieters hat diesen Prompt abgelehnt: {{error}}. Dieses Modell lehnt denselben Prompt erneut ab, schick ihn also nicht unverändert noch einmal. Auch eine mitgeschickte Referenzdatei kann der Grund sein, dann hilft ein neuer Prompt allein nicht. Formuliere den Prompt einmal um. Lehnt das Modell wieder ab, nimm eine andere Referenzdatei oder ein anderes Modell, statt es weiter zu versuchen. Es wurden keine Credits berechnet.",
      providerPromptRejected:
        "Der Bildanbieter hat die Eingabe abgelehnt. Formuliere sie um oder wähle ein anderes Modell. Es wurden keine Credits abgebucht.",
      modelRefusedWithAlternatives:
        "{{model}} hat diese Anfrage wegen seiner Inhaltsrichtlinien abgelehnt. Es wurden keine Credits abgebucht. Unzensierte Modelle dafür: {{models}}.",
      modelRefused:
        "{{model}} hat diese Anfrage wegen seiner Inhaltsrichtlinien abgelehnt. Formuliere den Prompt um oder wähle ein anderes Modell. Es wurden keine Credits abgebucht.",
      providerUsagePolicyRestricted:
        "Der Bildanbieter hat den Zugriff auf dieses Modell gemäß seinen Nutzungsrichtlinien eingeschränkt. Es wurden keine Credits abgebucht.",
      providerRequestBlocked:
        "Der Bildanbieter sperrt Anfragen von deinem Konto bis {{until}}. Die Sperre kommt vom Anbieter, nicht von uns. Wähle bis dahin ein anderes Bildmodell. Es wurden keine Credits abgebucht.",
      providerAccountUnavailable:
        "Dieses Modell ist gerade nicht verfügbar, weil bei uns etwas hakt. Wähle ein anderes Modell oder versuch es später noch einmal. Es wurden keine Credits berechnet.",
      providerOutage:
        "Der Bildanbieter ist gerade gestört oder überlastet: {{error}}. Das ist eine Störung, keine Ablehnung. Versuch es in einer Minute erneut oder wähle ein anderes Modell. Es wurden keine Credits berechnet.",
      providerError: "Anbieter-Fehler: {{error}}",
      noImageUrl: "Kein Bild-URL vom Anbieter zurückgegeben",
      noImageGenerated:
        "Das Modell hat kein Bild zurückgegeben. Meist wurde der Prompt abgelehnt (zum Beispiel Waffen, reale Personen oder geschützte Figuren) oder die Anfrage wird von diesem Modell nicht unterstützt. Formuliere den Prompt um oder wähle ein anderes Bildmodell. Hinweis: Referenzbilder werden von Text-zu-Bild-Modellen wie diesem nicht verwendet. Für diesen Versuch wurden dir keine Credits berechnet.",
      blankImage:
        "Das Modell hat ein komplett schwarzes Bild geliefert, es wurde verworfen. Dir wurde nichts berechnet. Versuch es erneut oder wähle ein anderes Bildmodell.",
      blankImageEdit:
        "{{model}} hat ein komplett schwarzes Bild geliefert, es wurde verworfen. Dir wurde nichts berechnet. Dieselbe Bearbeitung kann beim nächsten Versuch wieder schwarz werden. Diese Modelle bearbeiten Bilder über einen anderen Anbieter: {{models}}. Nimm eines davon oder ändere die Anweisung.",
      creditsFailed:
        "Credits für Bildgenerierung konnten nicht abgezogen werden",
      apiKeyNotConfigured: "API-Schlüssel nicht konfiguriert",
      externalServiceError: "Externer Dienst-Fehler: {{message}}",
      requestAborted: "Anfrage wurde abgebrochen",
      requestTimedOut: "Zeitüberschreitung bei der Bildgenerierung",
      requestFailed: "Anfrage fehlgeschlagen: {{message}}",
      pollFailed: "Abfrage fehlgeschlagen mit Status {{status}}",
      nonJsonResponse:
        "Anbieter lieferte keine JSON-Antwort (HTTP {{status}}): {{body}}",
    },
    success: {
      title: "Bild generiert",
      description: "Dein Bild wurde erfolgreich generiert",
    },
  },
  models: modelTranslations,
};
