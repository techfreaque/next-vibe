import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    audio: "Audio",
    ai: "KI",
  },
  post: {
    title: "Bild + Audio zu Video",
    titleShort: "Bild + Audio",
    description:
      "Macht aus einem Bild und einer Audiodatei ein MP4-Video: Das Bild steht, solange der Ton läuft. Kein Videomodell, keine Kosten: Die Dateien werden nur kombiniert. Passt für Hörbuchkapitel, Podcasts oder Songs mit Cover. Übergib imageUrl und audioUrl: die exakten URLs eines Bilds und einer Audiodatei, die hier erstellt oder von diesem Nutzer hochgeladen wurden (fremde Dateien und externe Links werden abgelehnt). Das Video ist H.264 + AAC und genau so lang wie das Audio (höchstens 2 Stunden); große Bilder werden auf 1920 px verkleinert. Kostenlos. Gibt videoUrl, durationSeconds, width und height zurück.",
    imageUrl: {
      label: "Bild",
      description:
        "Link des Bilds, das zu sehen sein soll. Nur eigene Bilder: in deinen Chats oder im Studio erstellt oder hochgeladen.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    audioUrl: {
      label: "Audio",
      description:
        "Link der Tonspur. Das Video dauert genau so lange wie dieses Audio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    backButton: {
      label: "Zurück",
    },
    submitButton: {
      label: "Video erstellen",
      loadingText: "Video wird erstellt...",
    },
    response: {
      videoUrl: "Video",
      durationSeconds: "Länge in Sekunden",
      width: "Breite",
      height: "Höhe",
    },
    errors: {
      validation_failed: {
        title: "Dateien prüfen",
        description: "Gib einen Bildlink und einen Audiolink an.",
      },
      network_error: {
        title: "Netzwerkfehler",
        description: "Der Server ist nicht erreichbar.",
      },
      unauthorized: {
        title: "Anmeldung nötig",
        description: "Melde dich an, um ein Video zu erstellen.",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Du darfst dieses Tool nicht nutzen.",
      },
      not_found: {
        title: "Datei nicht gefunden",
        description:
          "Das Bild oder das Audio existiert nicht oder gehört nicht dir.",
      },
      server_error: {
        title: "Serverfehler",
        description: "Beim Erstellen des Videos ist etwas schiefgelaufen.",
      },
      unknown_error: {
        title: "Unbekannter Fehler",
        description: "Das Video ließ sich nicht erstellen.",
      },
      unsaved_changes: {
        title: "Ungespeicherte Änderungen",
        description: "Speichere zuerst deine Änderungen.",
      },
      conflict: {
        title: "Konflikt",
        description: "Eine andere Anfrage hat das gleichzeitig geändert.",
      },
      imageUnavailable:
        "Das Bild ließ sich nicht öffnen. Nutze die exakte URL eines Bilds, das du hier erstellt oder hochgeladen hast.",
      audioUnavailable:
        "Das Audio ließ sich nicht öffnen. Nutze die exakte URL einer Audiodatei, die du hier erstellt oder hochgeladen hast.",
      notImage: "Die Bilddatei ist kein Standbild. Nutze PNG, JPEG oder WebP.",
      notAudio: "Die Audiodatei hat keine Tonspur, die dieses Tool lesen kann.",
      imageTooLarge: "Das Bild ist größer als {{limit}} MB.",
      audioTooLarge: "Das Audio ist größer als {{limit}} MB.",
      tooLong:
        "Das Audio ist {{minutes}} Minuten lang. Erlaubt sind {{limit}} Minuten.",
      ffmpegMissing:
        "Videoerstellung ist auf diesem Server noch nicht eingerichtet (ffmpeg fehlt).",
      muxFailed: "Das Video ließ sich nicht erstellen. Versuch es noch einmal.",
      storeFailed:
        "Das Video ließ sich nicht speichern. Versuch es noch einmal.",
    },
    success: {
      title: "Video fertig",
      description: "Aus Bild und Audio ist ein Video geworden.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    size: "{{width}} x {{height}}",
    free: "Kostenlos",
    download: "Herunterladen",
    working: "Dein Video wird erstellt...",
  },
};
