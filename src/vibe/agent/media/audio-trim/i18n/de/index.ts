import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Audio",
    trim: "Zuschneiden",
    ai: "KI",
  },
  post: {
    title: "Audio zuschneiden",
    titleShort: "Audio zuschneiden",
    dynamicTitle: "Zuschneiden {{start}} bis {{end}}",
    description:
      "Schneide eine Aufnahme auf den Teil zu, den du brauchst, oder wandle sie in MP3 um. Kostenlos.",
    aiDescription:
      "Schneidet eine Audiodatei über startMs und endMs auf einen Zeitbereich zu (Millisekunden ab Anfang; 90 s = 90000). AAC- (.m4a) und MP3-Dateien werden per Stream-Copy ohne Qualitätsverlust geschnitten, genau auf einen Audio-Frame (etwa 25 ms); andere Codecs, reencode=true oder ein Formatwechsel kodieren samplegenau nach AAC .m4a oder MP3 mit 192 kbps um. Setze format auf mp3, wenn das Ergebnis in concat_audio weitergeht (das fügt nur MP3 zusammen). Übergib inputAudioUrl: die genaue audioUrl einer hier erstellten oder hochgeladenen Datei (oder einen öffentlichen https-Link; fremde Dateien werden abgelehnt). Ein Video geht auch: dann wird seine Tonspur geschnitten. Gib zum Schneiden startMs (Standard 0), endMs (standardmäßig das Dateiende) oder beides an. Um die ganze Tonspur zu konvertieren, wähle mp3 oder m4a als format und lasse beide Zeitangaben leer. Maximal 2 Stunden. Kostenlos, ohne KI. Liefert audioUrl, durationSeconds, durationMs, trimmedStartMs, trimmedEndMs, codec und reencoded. Kopiere Dateipfade Zeichen für Zeichen aus einer imageUrl, videoUrl, audioUrl oder fileUrl, die dir gezeigt wurde; tippe oder rekonstruiere nie eine Datei-ID.",
    inputAudioUrl: {
      label: "Audio",
      description:
        "Link zu deiner Audiodatei: Sprache, Musik oder eine Tonspur aus deinen Chats oder dem Studio.",
      placeholder: "/api/de-DE/vibe/agent/chat/threads/files/...mp3",
    },
    startMs: {
      label: "Start (ms)",
      description:
        "Start in Millisekunden (z. B. 12500 für 12,5 s). Leer lassen für 0.",
    },
    endMs: {
      label: "Ende (ms)",
      description:
        "Ende in Millisekunden (z. B. 95000 für 1:35). Leer lassen bis zum Dateiende.",
    },
    format: {
      label: "Audioformat",
      description:
        "Original-Codec behalten oder immer MP3 bzw. M4A (AAC) schreiben.",
      options: {
        auto: "Original behalten (AAC oder MP3)",
        mp3: "MP3",
        m4a: "M4A (AAC)",
      },
    },
    reencode: {
      label: "Samplegenauer Schnitt",
      description:
        "Neu kodieren, damit der Schnitt exakt auf der Millisekunde liegt statt am nächsten Audio-Frame.",
    },
    backButton: {
      label: "Zurück",
    },
    submitButton: {
      label: "Audio zuschneiden",
      loadingText: "Wird zugeschnitten...",
    },
    response: {
      audioUrl: "Zugeschnittenes Audio",
      durationSeconds: "Länge in Sekunden",
      durationMs: "Länge in Millisekunden",
      trimmedStartMs: "Start (ms)",
      trimmedEndMs: "Ende (ms)",
      codec: "Codec",
      reencoded: "Umkodiert",
    },
    errors: {
      validation_failed: {
        title: "Schnittbereich prüfen",
        description:
          "Gib einen Audiolink und gültige Werte für startMs / endMs an.",
      },
      network_error: {
        title: "Netzwerkfehler",
        description: "Der Server ist nicht erreichbar.",
      },
      unauthorized: {
        title: "Anmeldung erforderlich",
        description: "Melde dich an, um Audio zuzuschneiden.",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Du darfst dieses Tool nicht verwenden.",
      },
      not_found: {
        title: "Audio nicht gefunden",
        description: "Die Audiodatei existiert nicht oder gehört nicht dir.",
      },
      server_error: {
        title: "Serverfehler",
        description: "Beim Zuschneiden des Audios ist etwas schiefgelaufen.",
      },
      unknown_error: {
        title: "Unbekannter Fehler",
        description: "Das Audio konnte nicht zugeschnitten werden.",
      },
      unsaved_changes: {
        title: "Ungespeicherte Änderungen",
        description: "Speichere zuerst deine Änderungen.",
      },
      conflict: {
        title: "Konflikt",
        description: "Eine andere Anfrage hat das gleichzeitig geändert.",
      },
      audioUnavailable:
        "Die Audiodatei ließ sich nicht öffnen. Nutze die genaue audioUrl einer Datei, die du hier erstellt oder hochgeladen hast.",
      notAudio:
        "Diese Datei enthält keinen Ton, den das Tool lesen kann. Nutze MP3, M4A, WAV oder ein Video mit Ton.",
      boundsMissing:
        "Gib startMs oder endMs an, um einen Abschnitt zuzuschneiden. Setze format auf mp3 oder m4a, um die gesamte Audiospur zu konvertieren.",
      endBeforeStart: "endMs muss größer als startMs sein.",
      startPastEnd:
        "Start {{start}} liegt am oder hinter dem Ende des Audios ({{duration}}).",
      endPastEnd:
        "Ende {{end}} liegt hinter dem Ende des Audios ({{duration}}).",
      tooLong:
        "Das zugeschnittene Audio wäre {{minutes}} Minuten lang. Erlaubt sind {{limit}} Minuten.",
      tooLarge: "Die Datei ist größer als {{limit}} MB.",
      ffmpegMissing:
        "Audio-Zuschnitt ist auf diesem Server noch nicht eingerichtet (ffmpeg fehlt).",
      trimFailed:
        "Das Audio konnte nicht zugeschnitten werden. Versuch es noch einmal.",
      storeFailed:
        "Das zugeschnittene Audio konnte nicht gespeichert werden. Versuch es noch einmal.",
    },
    success: {
      title: "Audio zugeschnitten",
      description: "Dein zugeschnittenes Audio ist fertig.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    range: "{{start}} - {{end}}",
    free: "Kostenlos",
    download: "Herunterladen",
    trimming: "Dein Audio wird zugeschnitten...",
    copied: "Stream-Copy, kein Qualitätsverlust",
    reencoded: "Samplegenau neu kodiert",
  },
};
