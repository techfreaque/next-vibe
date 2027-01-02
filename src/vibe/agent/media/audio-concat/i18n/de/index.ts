import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Audio",
    concat: "Zusammenfügen",
    ai: "KI",
  },
  post: {
    title: "Audioclips zusammenfügen",
    titleShort: "Audio zusammenfügen",
    dynamicTitle: "{{count}} Clips zusammenfügen",
    description:
      "Mach aus mehreren MP3-Clips eine Datei, etwa für ein Hörbuch oder eine lange Geschichte. Kostenlos.",
    aiDescription:
      "Fügt 2 bis 50 MP3-Clips in der angegebenen Reihenfolge zu einer MP3-Datei zusammen. Ideal, um mehrere Text-zu-Sprache-Teile zu einem Hörbuch oder einer Geschichte zu verbinden. Übergib audioUrls: die exakten audioUrl-Werte von Clips, die hier erstellt oder von diesem Nutzer hochgeladen wurden (oder ein öffentlicher https-Link; fremde Dateien werden abgelehnt). Alle Clips brauchen dieselbe Abtastrate und Kanalzahl; Clips derselben Stimme haben die immer. Kostenlos. Gibt audioUrl, durationSeconds und clipCount zurück. Kopiere Dateipfade Zeichen für Zeichen aus einer imageUrl, videoUrl, audioUrl oder fileUrl, die dir gezeigt wurde; tippe oder rekonstruiere nie eine Datei-ID.",
    form: {
      title: "Audio zusammenfügen",
      description: "Füg die Clip-Links in Abspielreihenfolge ein",
    },
    audioUrls: {
      label: "Clips in Abspielreihenfolge",
      description:
        "Ein MP3-Link pro Zeile, der erste Clip zuerst. Nur eigene Clips: Dateien, die du in deinen Chats oder im Studio erstellt oder hochgeladen hast. Ein öffentlicher https-Link geht auch.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    backButton: {
      label: "Zurück",
    },
    submitButton: {
      label: "Clips zusammenfügen",
      loadingText: "Wird zusammengefügt...",
    },
    response: {
      audioUrl: "Fertige Datei",
      durationSeconds: "Länge in Sekunden",
      clipCount: "Zusammengefügte Clips",
    },
    errors: {
      validation_failed: {
        title: "Clips prüfen",
        description: "Gib 2 bis 50 Clip-Links an.",
      },
      network_error: {
        title: "Netzwerkfehler",
        description: "Der Server ist nicht erreichbar.",
      },
      unauthorized: {
        title: "Anmeldung nötig",
        description: "Melde dich an, um Audioclips zusammenzufügen.",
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
        "Clip {{position}} ließ sich nicht öffnen. Nutze die exakte audioUrl eines Clips, den du hier erstellt oder hochgeladen hast.",
      notMp3:
        "Clip {{position}} ist keine MP3-Datei. Nur MP3-Clips lassen sich zusammenfügen.",
      formatMismatch:
        "Clip {{position}} hat {{found}}, Clip 1 hat {{expected}}. Füg nur Clips im selben Format zusammen, etwa Clips derselben Stimme.",
      tooLong:
        "Die fertige Datei wäre {{minutes}} Minuten lang. Erlaubt sind {{limit}} Minuten.",
      tooLarge:
        "Die Clips sind zusammen größer als {{limit}} MB. Füg weniger Clips auf einmal zusammen.",
      storeFailed:
        "Die fertige Datei ließ sich nicht speichern. Versuch es noch einmal.",
    },
    success: {
      title: "Audio zusammengefügt",
      description: "Deine Clips sind jetzt eine Datei.",
    },
  },
  widget: {
    format: "{{rate}} Hz, {{channels}}",
    mono: "Mono",
    stereo: "Stereo",
    clips: "{{count}} Clips",
    duration: "{{minutes}}:{{seconds}}",
    free: "Kostenlos",
    download: "Herunterladen",
    joining: "Deine Clips werden zusammengefügt...",
  },
};
