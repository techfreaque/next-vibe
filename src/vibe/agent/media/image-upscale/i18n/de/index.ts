import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Bild",
    upscale: "Hochskalieren",
    ai: "KI",
  },
  post: {
    title: "Bild hochskalieren",
    titleShort: "Hochskalieren",
    dynamicTitle: "{{scale}}x hochskalieren",
    dynamicTitleSize: "Auf {{width}} x {{height}} hochskalieren",
    description:
      "Skaliert ein Bild auf das 2- oder 4-Fache seiner Auflösung und schärft feine Details, ohne den Inhalt zu ändern, oder auf eine exakte Größe. Übergib inputMediaUrl (eine imageUrl von generate_image, eine absolute HTTP(S)-Bild-URL oder einen Storage- bzw. Cortex-Upload-Pfad) und scale (2 oder 4, Standard 2). Für eine exakte Größe übergib targetWidth und/oder targetHeight (bis 8192): Der kleinste Faktor, der sie erreicht, wird genutzt, danach wird das Ergebnis exakt auf die Zielgröße gebracht (Mitte bleibt, bei anderem Seitenverhältnis werden die Ränder gleichmäßig beschnitten; eine Seite allein behält die Form). Ein Ziel, das nicht größer als das Bild ist, wird nur skaliert: kostenlos. format webp (Standard), jpeg oder png. Der KI-Schritt braucht mindestens 256x256 Pixel. Gibt imageUrl, width, height, appliedScale und creditCost zurück. Kopiere Dateipfade Zeichen für Zeichen aus einer imageUrl, videoUrl, audioUrl oder fileUrl, die dir gezeigt wurde; tippe oder rekonstruiere nie eine Datei-ID.",
    form: {
      title: "Bild hochskalieren",
      description: "Wähle ein Bild und den Faktor",
    },
    inputMediaUrl: {
      label: "Bild-URL",
      description:
        "Das Bild zum Hochskalieren: ein Link zu einer PNG-, JPEG- oder WebP-Datei oder eines deiner generierten Bilder.",
      placeholder: "https://",
      previewFailed:
        "Die Vorschau konnte nicht geladen werden. Füge einen direkten Link zu einer Bilddatei (PNG, JPEG oder WebP) ein, keine Webseite oder keinen Freigabelink.",
    },
    scale: {
      label: "Vergrößerungsfaktor",
      description:
        "2x verdoppelt Breite und Höhe, 4x vervierfacht sie; sehr große Bilder werden bei etwa 16 Megapixeln begrenzt.",
      x2: "2x",
      x4: "4x",
    },
    targetWidth: {
      label: "Exakte Breite",
      description: "Endbreite in Pixeln. Leer lassen, um den Faktor zu nutzen.",
    },
    targetHeight: {
      label: "Exakte Höhe",
      description: "Endhöhe in Pixeln. Eine Seite allein behält die Form.",
    },
    format: {
      label: "Dateiformat",
      description:
        "PNG behält jedes Pixel. WebP-Dateien sind deutlich kleiner. JPEG lässt sich überall öffnen.",
      options: {
        png: "PNG",
        webp: "WebP",
        jpeg: "JPEG",
      },
    },
    backButton: {
      label: "Zurück",
    },
    submitButton: {
      label: "Bild hochskalieren",
      loadingText: "Wird hochskaliert...",
    },
    response: {
      imageUrl: "Hochskaliertes Bild",
      creditCost: "Verbrauchte Credits",
      width: "Breite in Pixeln",
      height: "Höhe in Pixeln",
      appliedScale: "Genutzter Faktor",
    },
    errors: {
      validation_failed: {
        title: "Eingabe prüfen",
        description: "Füge eine Bild-URL hinzu und wähle 2x oder 4x.",
      },
      network_error: {
        title: "Netzwerkfehler",
        description: "Der Hochskalierungsdienst ist nicht erreichbar.",
      },
      unauthorized: {
        title: "Anmeldung erforderlich",
        description: "Melde dich an, um Bilder hochzuskalieren.",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Du hast keine Berechtigung für dieses Werkzeug.",
      },
      not_found: {
        title: "Bild nicht gefunden",
        description: "Das Bild wurde nicht gefunden.",
      },
      server_error: {
        title: "Serverfehler",
        description: "Beim Hochskalieren ist etwas schiefgelaufen.",
      },
      unknown_error: {
        title: "Unbekannter Fehler",
        description: "Das Bild konnte nicht hochskaliert werden.",
      },
      unsaved_changes: {
        title: "Ungespeicherte Änderungen",
        description: "Speichere zuerst deine Änderungen.",
      },
      conflict: {
        title: "Konflikt",
        description: "Eine andere Anfrage hat das gleichzeitig geändert.",
      },
      providerUnavailable:
        "Hochskalieren ist auf diesem Server gerade nicht verfügbar.",
      imageUnavailable:
        "Das Bild ist nicht verfügbar. Es wurde gelöscht oder gehört zu einem Chat, den du nicht öffnen kannst. Nimm ein Bild aus diesem Chat oder lade es erneut hoch.",
      imageUnreachable:
        "Das Bild ließ sich nicht von {{host}} laden (Status {{status}}). Nutze einen direkten Link zur Bilddatei.",
      notAnImage: "Diese Datei ist kein PNG-, JPEG- oder WebP-Bild.",
      tooSmall:
        "Das Bild hat {{width}}x{{height}} Pixel. Zum Hochskalieren braucht es mindestens 256x256.",
      tooLarge: "Die Bilddatei ist größer als {{limit}} MB.",
      upscaleFailed: "Das Bild konnte nicht hochskaliert werden: {{error}}",
      contentRejected: "Der Anbieter hat dieses Bild abgelehnt.",
      noImage:
        "Der Anbieter hat kein Bild geliefert. Dir wurde nichts berechnet.",
      resizeFailed:
        "Das Bild konnte nicht skaliert werden. Dir wurde nichts berechnet.",
    },
    success: {
      title: "Bild hochskaliert",
      description: "Dein Bild ist jetzt größer und schärfer.",
    },
  },
  widget: {
    perImage: "{{amount}} Credits / Bild",
    size: "{{width}} x {{height}} px",
    download: "Herunterladen",
    creating: "Dein Bild wird hochskaliert...",
    open: "In voller Größe öffnen",
  },
};
