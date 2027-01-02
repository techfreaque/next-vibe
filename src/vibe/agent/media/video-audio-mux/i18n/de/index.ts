import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    audio: "Audio",
    ai: "KI",
  },
  post: {
    title: "Video + Audio kombinieren",
    titleShort: "Video + Audio",
    description:
      "Leg Musik oder eine Stimme über ein Video oder ersetze seinen Ton. Kostenlos.",
    aiDescription:
      "Kombiniert einen Videoclip mit einer Audiospur zu einer MP4-Datei (H.264 + 48 kHz Stereo-AAC mit Faststart). Ideal für Musik oder Voiceover unter stummen Videoclips oder zum Ersetzen/Mischen bestehenden Videotons. Übergib inputVideoUrl und audioUrl deiner eigenen Dateien. Optional audioMode (replace/mix), audioVolume (0-4), videoAudioVolume (0-4) und audioFit (trim/loop). Maximal 30 Minuten. Kostenlos, ohne KI. Kopiere Dateipfade Zeichen für Zeichen aus einer imageUrl, videoUrl, audioUrl oder fileUrl, die dir gezeigt wurde; tippe oder rekonstruiere nie eine Datei-ID.",
    inputVideoUrl: {
      label: "Video",
      description:
        "Link zu deinem Videoclip: eine Datei aus deinen Chats oder dem Studio.",
      placeholder: "/api/de-DE/vibe/agent/chat/threads/files/...mp4",
    },
    audioUrl: {
      label: "Audio",
      description:
        "Link zu deiner Audiospur (Musik, Sprache oder Soundeffekt).",
      placeholder: "/api/de-DE/vibe/agent/chat/threads/files/...mp3",
    },
    audioMode: {
      label: "Audiomodus",
      description:
        "Ersetzen entfernt vorhandenen Videoton. Mischen legt das neue Audio über den vorhandenen Videoton.",
      options: {
        replace: "Videoton ersetzen (Standard)",
        mix: "Mit vorhandenem Videoton mischen",
      },
    },
    audioFit: {
      label: "Audio an Video anpassen",
      description:
        "Kürzen schneidet längeres Audio ab (oder füllt kurzes mit Stille). Wiederholen loopt kurzes Audio über die gesamte Videolänge.",
      options: {
        trim: "Auf Videolänge kürzen / auffüllen (Standard)",
        loop: "Audio über das Video wiederholen",
      },
    },
    audioVolume: {
      label: "Lautstärke neues Audio",
      description:
        "Lautstärkefaktor für die hinzugefügte Audiospur (0 bis 4, Standard 1.0, z. B. 0.3 für Hintergrundmusik).",
    },
    videoAudioVolume: {
      label: "Lautstärke Originalton",
      description:
        "Lautstärkefaktor für den vorhandenen Videoton beim Mischen (0 bis 4, Standard 1.0).",
    },
    backButton: {
      label: "Zurück",
    },
    submitButton: {
      label: "Video & Audio kombinieren",
      loadingText: "Kombiniere...",
    },
    response: {
      videoUrl: "Kombiniertes Video",
      durationSeconds: "Länge in Sekunden",
      width: "Breite",
      height: "Höhe",
      appliedAudioMode: "Audiomodus",
      mixedExistingAudio: "Mit Originalton gemischt",
      reencodedVideo: "Video neu kodiert",
    },
    errors: {
      validation_failed: {
        title: "Dateien prüfen",
        description:
          "Gib einen Videolink, einen Audiolink und gültige Optionen an.",
      },
      network_error: {
        title: "Netzwerkfehler",
        description: "Der Server war nicht erreichbar.",
      },
      unauthorized: {
        title: "Anmeldung erforderlich",
        description: "Melde dich an, um Video und Audio zu kombinieren.",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Du hast keine Berechtigung für dieses Werkzeug.",
      },
      not_found: {
        title: "Datei nicht gefunden",
        description: "Video oder Audio existiert nicht oder gehört dir nicht.",
      },
      server_error: {
        title: "Serverfehler",
        description:
          "Beim Kombinieren von Video und Audio ist etwas schiefgegangen.",
      },
      unknown_error: {
        title: "Unbekannter Fehler",
        description: "Video und Audio konnten nicht kombiniert werden.",
      },
      unsaved_changes: {
        title: "Ungespeicherte Änderungen",
        description: "Speichere deine Änderungen zuerst.",
      },
      conflict: {
        title: "Konflikt",
        description: "Eine andere Anfrage hat dies gleichzeitig geändert.",
      },
      videoUnavailable:
        "Das Video konnte nicht geöffnet werden. Nutze die genaue URL eines hier erstellten oder hochgeladenen Videos.",
      audioUnavailable:
        "Das Audio konnte nicht geöffnet werden. Nutze die genaue URL einer hier erstellten oder hochgeladenen Audiodatei.",
      notVideo:
        "Die Videodatei ist kein lesbares Video. Verwende einen MP4- oder Videoclip.",
      notAudio: "Die Audiodatei enthält keine lesbare Tonspur.",
      videoTooLarge: "Das Video ist größer als {{limit}} MB.",
      audioTooLarge: "Das Audio ist größer als {{limit}} MB.",
      tooLong:
        "Das Video ist {{minutes}} Minuten lang. Das Limit liegt bei {{limit}} Minuten.",
      ffmpegMissing:
        "Video-Muxing ist auf diesem Server noch nicht eingerichtet (ffmpeg fehlt).",
      muxFailed:
        "Video und Audio konnten nicht kombiniert werden. Bitte erneut versuchen.",
      storeFailed:
        "Das kombinierte Video konnte nicht gespeichert werden. Bitte erneut versuchen.",
    },
    success: {
      title: "Video fertig",
      description: "Dein Video und Audio sind jetzt kombiniert.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    size: "{{width}} x {{height}}",
    free: "Kostenlos",
    download: "Herunterladen",
    working: "Kombiniere Video und Audio...",
    replaced: "Audiospur hinzugefügt (AAC)",
    mixed: "Mit Originalton gemischt (AAC)",
  },
};
