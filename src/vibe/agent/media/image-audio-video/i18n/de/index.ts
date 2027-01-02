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
      "Mach aus einem Bild und einer Aufnahme ein Video, für einen Song, Podcast oder ein Hörbuch. Kostenlos.",
    aiDescription:
      "Macht aus einem Bild und einer Audiodatei ein MP4-Video: Das Bild steht, solange der Ton läuft. Kein Videomodell, keine Kosten: Die Dateien werden nur kombiniert. Passt für Hörbuchkapitel, Podcasts oder Songs mit Cover. Übergib imageUrl und audioUrl: die exakten URLs eines Bilds und einer Audiodatei, die hier erstellt oder von diesem Nutzer hochgeladen wurden (oder ein öffentlicher https-Link; fremde Dateien werden abgelehnt). Standardmäßig wird die kompakte Standbild-Voreinstellung genutzt (konstante 10 fps, geschlossene Keyframes alle 5 s, 128 kbps 48 kHz Stereo-AAC, faststart) für kleine Dateien mit flüssiger mobiler Wiedergabe. Mit quality (compact, balanced, high), crf (0-51) und fps (5-60) kannst du Dateigröße und Schärfe anpassen. Höchstens 2 Stunden; große Bilder werden auf 1920 px verkleinert. Kostenlos. Gibt videoUrl, durationSeconds, width und height zurück. Kopiere Dateipfade Zeichen für Zeichen aus einer imageUrl, videoUrl, audioUrl oder fileUrl, die dir gezeigt wurde; tippe oder rekonstruiere nie eine Datei-ID.",
    imageUrl: {
      label: "Bild",
      description:
        "Link des Bilds, das zu sehen sein soll. Nur eigene Bilder: in deinen Chats oder im Studio erstellt oder hochgeladen. Ein öffentlicher https-Link geht auch.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    audioUrl: {
      label: "Audio",
      description:
        "Link der Tonspur. Das Video dauert genau so lange wie dieses Audio. Ein öffentlicher https-Link geht auch.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    quality: {
      label: "Qualitätsprofil",
      description:
        "Optional. compact (Standard) erzeugt kleine Standbild-Dateien (10 fps, 128k Audio). balanced nutzt 12 fps und 160k Audio. high nutzt 25 fps und 192k Audio.",
      options: {
        compact: "Kompakt (kleinste Datei, Standard)",
        balanced: "Ausgewogen (schärferes Bild, 160k Audio)",
        high: "Hoch (25 fps, 192k Audio)",
      },
    },
    crf: {
      label: "Videoqualität (CRF)",
      description:
        "Optionaler Wert von 0 (verlustfrei) bis 51 (kleinste Datei). Standard kommt vom Profil (30 bei compact, 26 bei balanced, 22 bei high).",
    },
    fps: {
      label: "Bildrate (FPS)",
      description:
        "Optionale konstante Bildrate von 5 bis 60. Standard kommt vom Profil (10 bei compact, 12 bei balanced, 25 bei high).",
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
