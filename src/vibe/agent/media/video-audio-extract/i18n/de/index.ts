import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    audio: "Audio",
    ai: "KI",
  },
  post: {
    title: "Audio aus Video extrahieren",
    titleShort: "Audio extrahieren",
    dynamicTitle: "Audio als {{format}} extrahieren",
    description: "Speichere den Ton eines Videos als Audiodatei. Kostenlos.",
    aiDescription:
      "Speichert die Tonspur eines Videos als Audiodatei. Ist die Spur AAC (.m4a) oder MP3 (.mp3), wird sie per Stream-Copy ohne Qualitätsverlust übernommen; jeder andere Codec wird nach AAC .m4a mit 192 kbps umkodiert. Setze format auf mp3, wenn die Datei in concat_audio weitergeht (das fügt nur MP3 zusammen), oder auf m4a für immer AAC. Übergib inputVideoUrl: die genaue URL eines hier erstellten oder hochgeladenen Videos (oder einen öffentlichen https-Link; fremde Dateien werden abgelehnt). Hat das Video keine Tonspur, kommt eine klare Fehlermeldung. Bis 2 Stunden Audio, 500 MB Video. Kostenlos, ohne KI. Liefert audioUrl, durationSeconds, codec, sourceCodec und reencoded. Kopiere Dateipfade Zeichen für Zeichen aus einer imageUrl, videoUrl, audioUrl oder fileUrl, die dir gezeigt wurde; tippe oder rekonstruiere nie eine Datei-ID.",
    inputVideoUrl: {
      label: "Video",
      description:
        "Link zu deinem Video: ein Clip, den du in deinen Chats oder im Studio erstellt oder hochgeladen hast.",
      placeholder: "/api/de-DE/vibe/agent/chat/threads/files/...mp4",
    },
    format: {
      label: "Audioformat",
      description:
        "Originalspur behalten oder immer MP3 bzw. M4A (AAC) schreiben.",
      options: {
        auto: "Original behalten (AAC oder MP3)",
        mp3: "MP3",
        m4a: "M4A (AAC)",
      },
    },
    backButton: {
      label: "Zurück",
    },
    submitButton: {
      label: "Audio extrahieren",
      loadingText: "Wird extrahiert...",
    },
    response: {
      audioUrl: "Audiodatei",
      durationSeconds: "Länge in Sekunden",
      codec: "Codec",
      sourceCodec: "Quell-Codec",
      reencoded: "Umkodiert",
    },
    errors: {
      validation_failed: {
        title: "Videolink prüfen",
        description:
          "Gib den Link eines Videos an, das du hier erstellt oder hochgeladen hast.",
      },
      network_error: {
        title: "Netzwerkfehler",
        description: "Der Server ist nicht erreichbar.",
      },
      unauthorized: {
        title: "Anmeldung erforderlich",
        description: "Melde dich an, um Audio zu extrahieren.",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Du darfst dieses Tool nicht verwenden.",
      },
      not_found: {
        title: "Video nicht gefunden",
        description: "Das Video existiert nicht oder gehört nicht dir.",
      },
      server_error: {
        title: "Serverfehler",
        description: "Beim Extrahieren des Audios ist etwas schiefgelaufen.",
      },
      unknown_error: {
        title: "Unbekannter Fehler",
        description: "Das Audio konnte nicht extrahiert werden.",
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
        "Das Video ließ sich nicht öffnen. Nutze die genaue videoUrl eines Clips, den du hier erstellt oder hochgeladen hast.",
      notVideo:
        "Diese Datei ist kein Video, das dieses Tool lesen kann. Nutze ein MP4 oder einen anderen Videoclip.",
      noAudioTrack:
        "Dieses Video hat keine Tonspur, also gibt es kein Audio zum Extrahieren.",
      tooLong:
        "Die Tonspur ist {{minutes}} Minuten lang. Erlaubt sind {{limit}} Minuten.",
      tooLarge: "Das Video ist größer als {{limit}} MB.",
      ffmpegMissing:
        "Audio-Extraktion ist auf diesem Server noch nicht eingerichtet (ffmpeg fehlt).",
      extractFailed:
        "Das Audio konnte nicht extrahiert werden. Versuch es noch einmal.",
      storeFailed:
        "Die Audiodatei konnte nicht gespeichert werden. Versuch es noch einmal.",
    },
    success: {
      title: "Audio extrahiert",
      description: "Deine Audiodatei ist fertig.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    free: "Kostenlos",
    download: "Herunterladen",
    extracting: "Tonspur wird extrahiert...",
    copied: "Originalspur, kein Qualitätsverlust",
    reencoded: "Umkodiert aus {{codec}}",
  },
};
