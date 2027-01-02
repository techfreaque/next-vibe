import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    frame: "Einzelbild",
    image: "Bild",
  },
  post: {
    title: "Einzelbild aus Video speichern",
    titleShort: "Einzelbild",
    dynamicTitleAt: "Einzelbild bei {{timestamp}}",
    dynamicTitleFirst: "Erstes Bild",
    description:
      "Speichere ein Einzelbild aus einem Video, zum Beispiel als Start für den nächsten Clip. Kostenlos.",
    aiDescription:
      "Speichert ein Einzelbild eines Videos als Bild: das letzte Bild (Standard), das erste Bild oder das Bild an einem Zeitpunkt. Das letzte Bild dient als Startbild für den nächsten generate_video-Clip, so werden Clips zu einer längeren Szene verkettet. Übergib videoUrl: die exakte videoUrl eines Clips, der hier erstellt oder von diesem Nutzer hochgeladen wurde (oder ein öffentlicher https-Link; fremde Dateien werden abgelehnt). Optional position (last, first, timestamp), timestamp (Sekunden oder m:ss, z. B. 14.9 oder 0:14.9) und format (webp Standard, jpeg, png verlustfrei). Kostenlos, keine KI. Gibt imageUrl (direkt nutzbar als frameReferences [{url, role: first}] in generate_video), timestampSeconds, videoDurationSeconds, width und height zurück. Kopiere Dateipfade Zeichen für Zeichen aus einer imageUrl, videoUrl, audioUrl oder fileUrl, die dir gezeigt wurde; tippe oder rekonstruiere nie eine Datei-ID.",
    videoUrl: {
      label: "Video",
      description:
        "Link zu deinem Video: ein Clip, den du in deinen Chats oder im Studio erstellt oder hochgeladen hast.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp4",
    },
    position: {
      label: "Bild",
      description:
        "Das letzte Bild startet den nächsten Clip. Das erste Bild zeigt den Anfang. Zeitpunkt nimmt das Bild an der eingegebenen Stelle.",
      options: {
        last: "Letztes Bild",
        first: "Erstes Bild",
        timestamp: "An einem Zeitpunkt",
      },
    },
    timestamp: {
      label: "Zeitpunkt",
      description: "Sekunden oder Minuten:Sekunden, z. B. 14,9 oder 0:14,9.",
      placeholder: "0:14.9",
    },
    format: {
      label: "Bildformat",
      description:
        "WebP ist klein. PNG behält jedes Pixel. JPEG lässt sich überall öffnen.",
      options: {
        webp: "WebP (kleiner)",
        png: "PNG (verlustfrei)",
        jpeg: "JPEG",
      },
    },
    backButton: {
      label: "Zurück",
    },
    submitButton: {
      label: "Bild speichern",
      loadingText: "Bild wird gespeichert...",
    },
    response: {
      imageUrl: "Einzelbild",
      timestampSeconds: "Aufgenommen bei (Sekunden)",
      videoDurationSeconds: "Videolänge (Sekunden)",
      width: "Breite",
      height: "Höhe",
    },
    errors: {
      validation_failed: {
        title: "Eingabe prüfen",
        description: "Gib einen Videolink und einen gültigen Zeitpunkt an.",
      },
      network_error: {
        title: "Netzwerkfehler",
        description: "Der Server ist nicht erreichbar.",
      },
      unauthorized: {
        title: "Anmeldung nötig",
        description: "Melde dich an, um Einzelbilder zu speichern.",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Du darfst dieses Werkzeug nicht nutzen.",
      },
      not_found: {
        title: "Video nicht gefunden",
        description: "Das Video existiert nicht oder gehört dir nicht.",
      },
      server_error: {
        title: "Serverfehler",
        description: "Beim Speichern des Bildes ist etwas schiefgelaufen.",
      },
      unknown_error: {
        title: "Unbekannter Fehler",
        description: "Das Bild konnte nicht gespeichert werden.",
      },
      unsaved_changes: {
        title: "Ungespeicherte Änderungen",
        description: "Speichere zuerst deine Änderungen.",
      },
      conflict: {
        title: "Konflikt",
        description: "Eine andere Anfrage hat das gleichzeitig geändert.",
      },
      videoUnavailable:
        "Das Video ließ sich nicht öffnen. Nutze die exakte videoUrl eines Clips, den du hier erstellt oder hochgeladen hast.",
      notVideo:
        "Diese Datei ist kein Video, das dieses Werkzeug lesen kann. Nutze einen MP4-Clip.",
      badTimestamp:
        "{{timestamp}} ist kein Zeitpunkt. Nutze Sekunden oder Minuten:Sekunden, z. B. 14,9 oder 0:14,9.",
      timestampMissing:
        "Gib einen Zeitpunkt an, z. B. 0:14,9, oder wähle das erste oder letzte Bild.",
      pastEnd:
        "{{timestamp}} liegt hinter dem Videoende. Das Video ist {{duration}} lang.",
      tooLarge: "Das Video ist größer als {{limit}} MB.",
      ffmpegMissing:
        "Der Bildexport ist auf diesem Server noch nicht eingerichtet (ffmpeg fehlt).",
      extractFailed:
        "Das Bild ließ sich nicht aus diesem Video lesen. Versuch es noch einmal.",
      storeFailed:
        "Das Bild konnte nicht gespeichert werden. Versuch es noch einmal.",
    },
    success: {
      title: "Bild gespeichert",
      description: "Das Einzelbild ist als Bild gespeichert.",
    },
  },
  widget: {
    saveFrame: "Einzelbild speichern",
    saveFrameHint:
      "Letztes Bild, erstes Bild oder ein Bild an einem Zeitpunkt als Bild speichern",
    takenAt: "Bei {{timestamp}} von {{duration}}",
    size: "{{width}} x {{height}}",
    free: "Kostenlos",
    download: "Herunterladen",
    extracting: "Bild wird ausgelesen...",
    useAsStart: "Als Startbild für neuen Clip",
  },
};
