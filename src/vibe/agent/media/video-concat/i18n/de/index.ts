import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    concat: "Zusammenfügen",
    ai: "KI",
  },
  post: {
    title: "Videoclips zusammenfügen",
    titleShort: "Videos zusammenfügen",
    dynamicTitle: "{{count}} Clips zusammenfügen",
    description:
      "Mach aus deinen Clips ein Video, auf Wunsch mit Übergängen. Kostenlos.",
    aiDescription:
      "Fügt 1 bis 20 Videoclips in der angegebenen Reihenfolge zu einer MP4-Datei zusammen, oder kodiert einen einzelnen Clip neu, um ihn zu verkleinern. Übergib videoUrls: die exakten videoUrl-Werte von Clips, die hier erstellt oder von diesem Nutzer hochgeladen wurden (oder ein öffentlicher https-Link; fremde Dateien werden abgelehnt). Passende MP4-Clips werden ohne Qualitätsverlust verbunden; gemischte Clips, Übergänge oder Neukodierungen werden als konstante H.264 + 48 kHz Stereo-AAC mit faststart erzeugt. Optionale Angaben für transition (none als Standard, crossfade, fadeToBlack) und transitionDuration (0,1 bis 5 Sekunden, Standard 0,5) setzen weiche Bild- und Tonübergänge zwischen den Clips und starten eine Neukodierung. Optionale Angaben für quality (compact für Standbild oder kleinste Dateien, balanced als Standard, high), crf (0-51) und fps (5-60) starten eine Neukodierung. Höchstens 30 Minuten insgesamt. Kostenlos. Gibt videoUrl, durationSeconds, clipCount und reencoded zurück. Kopiere Dateipfade Zeichen für Zeichen aus einer imageUrl, videoUrl, audioUrl oder fileUrl, die dir gezeigt wurde; tippe oder rekonstruiere nie eine Datei-ID.",
    videoUrls: {
      label: "Clips in Abspielreihenfolge",
      description:
        "Ein Videolink pro Zeile, der erste Clip zuerst. Eigene Clips aus deinen Chats oder dem Studio oder öffentliche https-Links.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp4",
    },
    reencode: {
      label: "Video neu kodieren",
      description:
        "Schreibt die Zeitstempel neu und erzeugt eine MP4-Datei mit H.264. Einzelne Clips werden immer neu kodiert.",
    },
    quality: {
      label: "Qualitätsprofil",
      description:
        "Optional. compact erzeugt kleine Dateien für Standbild- oder Sprechervideos (10 fps, Standbild-Optimierung, 128k Audio). balanced (Standard) passt zu normalen Clips (128k Audio). high bewahrt maximale Details (192k Audio). Eine Auswahl startet eine Neukodierung.",
      options: {
        compact: "Kompakt (kleinste Datei, für Standbilder)",
        balanced: "Ausgewogen (normales Video, Standard)",
        high: "Hoch (maximale Details, 192k Audio)",
      },
    },
    crf: {
      label: "Videoqualität (CRF)",
      description:
        "Optionaler Wert von 0 (verlustfrei) bis 51 (kleinste Datei). Standard kommt vom Profil (30 bei compact, 23 bei balanced, 18 bei high). Ein eigener Wert startet eine Neukodierung.",
    },
    fps: {
      label: "Bildrate (FPS)",
      description:
        "Optionale konstante Bildrate von 5 bis 60. Standard ist die Rate des ersten Clips (oder 10 fps bei compact). Ein eigener Wert startet eine Neukodierung.",
    },
    transition: {
      label: "Übergang zwischen Clips",
      description:
        "Optional. none (Standard) schneidet hart zwischen den Clips. crossfade blendet weich in den nächsten Clip über. fadeToBlack blendet über Schwarz auf und ab. Jeder Übergang startet eine Neukodierung.",
      options: {
        none: "Keiner (harter Schnitt, Standard)",
        crossfade: "Überblendung (Crossfade)",
        fadeToBlack: "Abblenden nach Schwarz (Fade-to-Black)",
      },
    },
    transitionDuration: {
      label: "Übergangsdauer (Sekunden)",
      description:
        "Optionale Dauer jedes Übergangs von 0,1 bis 5 Sekunden (Standard 0,5). Wird bei sehr kurzen Clips automatisch gekürzt, damit sich Übergänge nicht überschneiden.",
    },
    backButton: {
      label: "Zurück",
    },
    submitButton: {
      label: "Clips zusammenfügen",
      loadingText: "Wird zusammengefügt...",
    },
    response: {
      videoUrl: "Fertige Datei",
      durationSeconds: "Länge in Sekunden",
      clipCount: "Zusammengefügte Clips",
      reencoded: "Neu kodiert",
    },
    errors: {
      validation_failed: {
        title: "Clips prüfen",
        description: "Gib 1 bis 20 Clip-Links an.",
      },
      network_error: {
        title: "Netzwerkfehler",
        description: "Der Server ist nicht erreichbar.",
      },
      unauthorized: {
        title: "Anmeldung nötig",
        description: "Melde dich an, um Videoclips zusammenzufügen.",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Du darfst dieses Tool nicht nutzen.",
      },
      not_found: {
        title: "Clip nicht gefunden",
        description: "Einer der Clips existiert nicht oder gehört nicht dir.",
      },
      server_error: {
        title: "Serverfehler",
        description: "Beim Zusammenfügen ist etwas schiefgelaufen.",
      },
      unknown_error: {
        title: "Unbekannter Fehler",
        description: "Die Clips ließen sich nicht zusammenfügen.",
      },
      unsaved_changes: {
        title: "Ungespeicherte Änderungen",
        description: "Speichere zuerst deine Änderungen.",
      },
      conflict: {
        title: "Konflikt",
        description: "Eine andere Anfrage hat das gleichzeitig geändert.",
      },
      clipUnavailable:
        "Clip {{position}} ließ sich nicht öffnen. Nutze die exakte videoUrl eines Clips, den du hier erstellt oder hochgeladen hast.",
      notVideo:
        "Clip {{position}} ist keine Videodatei, die dieses Tool lesen kann. Nutze MP4-Clips.",
      stillImage:
        "Clip {{position}} ist ein Standbild, kein Video. Mach aus jedem Bild zuerst mit image_audio_to_video einen Clip und füge dann die Clips zusammen.",
      tooLong:
        "Das fertige Video wäre {{minutes}} Minuten lang. Erlaubt sind {{limit}} Minuten.",
      tooLarge:
        "Die Clips sind zusammen größer als {{limit}} MB. Füg weniger Clips auf einmal zusammen.",
      ffmpegMissing:
        "Videos zusammenfügen ist auf diesem Server noch nicht eingerichtet (ffmpeg fehlt).",
      joinFailed:
        "Die Clips ließen sich nicht zusammenfügen. Versuch es noch einmal oder nimm weniger Clips.",
      storeFailed:
        "Das fertige Video ließ sich nicht speichern. Versuch es noch einmal.",
    },
    success: {
      title: "Video zusammengefügt",
      description: "Aus deinen Clips ist ein Video geworden.",
    },
  },
  widget: {
    clips: "{{count}} Clips",
    duration: "{{minutes}}:{{seconds}}",
    free: "Kostenlos",
    download: "Herunterladen",
    joining: "Deine Clips werden zusammengefügt...",
    copied: "Ohne Neukodierung zusammengefügt",
    reencoded: "Neu kodiert in H.264 + AAC",
  },
};
