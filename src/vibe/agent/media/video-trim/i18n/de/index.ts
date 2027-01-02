import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    trim: "Zuschneiden",
    ai: "KI",
  },
  post: {
    title: "Video zuschneiden",
    titleShort: "Video trimmen",
    dynamicTitle: "Zuschneiden {{start}} bis {{end}}",
    description:
      "Schneide ein Video auf den Teil zu, den du brauchst. Kostenlos.",
    aiDescription:
      "Schneidet einen Videoclip millisekundengenau über startMs und endMs. Nutzt Stream-Copy nur dann, wenn beide Schnittpunkte exakt auf Keyframes eines B-Frame-freien H.264-MP4 liegen; sonst wird bildgenau nach CFR H.264 + 48 kHz Stereo-AAC mit Faststart neu kodiert. Übergib inputVideoUrl: die genaue URL eines hier erstellten oder hochgeladenen Videos. Gib startMs, endMs oder beides an. Maximal 30 Minuten. Kostenlos, ohne KI. Kopiere Dateipfade Zeichen für Zeichen aus einer imageUrl, videoUrl, audioUrl oder fileUrl, die dir gezeigt wurde; tippe oder rekonstruiere nie eine Datei-ID.",
    inputVideoUrl: {
      label: "Video",
      description:
        "Link zu deinem Video: ein Clip aus deinen Chats oder dem Studio.",
      placeholder: "/api/de-DE/vibe/agent/chat/threads/files/...mp4",
    },
    startMs: {
      label: "Start (ms)",
      description:
        "Startzeitpunkt in Millisekunden (z. B. 1250 für 1,25 s). Leer lassen für 0 ms.",
    },
    endMs: {
      label: "Ende (ms)",
      description:
        "Endzeitpunkt in Millisekunden (z. B. 4500 für 4,5 s). Leer lassen für das Videoende.",
    },
    reencode: {
      label: "Neu kodieren erzwingen",
      description:
        "Immer bildgenau nach H.264 + AAC neu kodieren, auch bei Keyframe-Schnitten.",
    },
    backButton: {
      label: "Zurück",
    },
    submitButton: {
      label: "Video zuschneiden",
      loadingText: "Schneide zu...",
    },
    response: {
      videoUrl: "Zugeschnittenes Video",
      durationSeconds: "Länge in Sekunden",
      durationMs: "Länge in Millisekunden",
      trimmedStartMs: "Start (ms)",
      trimmedEndMs: "Ende (ms)",
      width: "Breite",
      height: "Höhe",
      reencoded: "Neu kodiert",
    },
    errors: {
      validation_failed: {
        title: "Schnittbereich prüfen",
        description: "Gib einen Videolink und gültige startMs-/endMs-Werte an.",
      },
      network_error: {
        title: "Netzwerkfehler",
        description: "Der Server war nicht erreichbar.",
      },
      unauthorized: {
        title: "Anmeldung erforderlich",
        description: "Melde dich an, um Videos zuzuschneiden.",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Du hast keine Berechtigung für dieses Werkzeug.",
      },
      not_found: {
        title: "Video nicht gefunden",
        description: "Das Video existiert nicht oder gehört dir nicht.",
      },
      server_error: {
        title: "Serverfehler",
        description: "Beim Zuschneiden des Videos ist etwas schiefgegangen.",
      },
      unknown_error: {
        title: "Unbekannter Fehler",
        description: "Das Video konnte nicht zugeschnitten werden.",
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
        "Das Video konnte nicht geöffnet werden. Nutze die genaue videoUrl eines hier erstellten oder hochgeladenen Clips.",
      notVideo:
        "Diese Datei ist kein lesbares Video. Verwende einen MP4- oder Videoclip.",
      boundsMissing:
        "Gib mindestens startMs oder endMs an, um den Schnittbereich festzulegen.",
      endBeforeStart: "endMs muss größer als startMs sein.",
      startPastEnd:
        "Start {{start}} liegt am oder hinter dem Videoende ({{duration}}).",
      endPastEnd: "Ende {{end}} liegt hinter dem Videoende ({{duration}}).",
      tooLong:
        "Der zugeschnittene Clip wäre {{minutes}} Minuten lang. Das Limit liegt bei {{limit}} Minuten.",
      tooLarge: "Das Video ist größer als {{limit}} MB.",
      ffmpegMissing:
        "Das Zuschneiden von Videos ist auf diesem Server noch nicht eingerichtet (ffmpeg fehlt).",
      trimFailed:
        "Das Video konnte nicht zugeschnitten werden. Bitte erneut versuchen.",
      storeFailed:
        "Das zugeschnittene Video konnte nicht gespeichert werden. Bitte erneut versuchen.",
    },
    success: {
      title: "Video zugeschnitten",
      description: "Dein zugeschnittener Clip ist fertig.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    range: "{{start}} - {{end}}",
    free: "Kostenlos",
    download: "Herunterladen",
    trimming: "Schneide dein Video zu...",
    copied: "Exakte Stream-Kopie",
    reencoded: "Bildgenau neu kodiert",
  },
};
