import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    vision: "Vision",
    ai: "KI",
  },
  post: {
    title: "Video beschreiben",
    titleShort: "Video beschreiben",
    dynamicTitle: "Beschreiben: {{filename}}",
    description:
      "Erfahre in Worten, was in einem Video passiert. Das Vision-Modell aus deinen Einstellungen sieht es sich an.",
    aiDescription:
      "Beschreibe ein Video mit dem Vision-Modell aus deinen Einstellungen. Kopiere Dateipfade Zeichen für Zeichen aus einer imageUrl, videoUrl, audioUrl oder fileUrl, die dir gezeigt wurde; tippe oder rekonstruiere nie eine Datei-ID. Es nimmt nur fileUrl und context: Es gibt kein Feld model, und ein Aufruf kann kein anderes Modell wählen.",
    fileUrl: {
      label: "Video-URL",
      description:
        "Die Videodatei: eine videoUrl oder ein Anhangspfad aus diesem Chat oder ein direkter Link zu einer MP4- oder WebM-Datei. Eine Seite, die ein Video zeigt (TikTok, YouTube, ein Beitrag), ist keine Datei.",
    },
    context: {
      label: "Kontext",
      description: "Optionaler Kontext zur Steuerung der Beschreibung",
      placeholder: "Beschreibe dieses Video mit Fokus auf...",
    },
    submitButton: {
      label: "Video beschreiben",
      loadingText: "Beschreibe...",
    },
    response: {
      text: "Beschreibung",
      model: "Verwendetes Modell",
      creditCost: "Verwendete Credits",
    },
    errors: {
      validation_failed: {
        title: "Validierungsfehler",
        description: "Bitte gib eine gültige Video-URL an",
      },
      network_error: {
        title: "Netzwerkfehler",
        description: "Verbindung zum Vision-Dienst fehlgeschlagen",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Bitte melde dich an",
      },
      forbidden: {
        title: "Verboten",
        description: "Du hast keine Berechtigung",
      },
      not_found: {
        title: "Nicht gefunden",
        description: "Das Video wurde nicht gefunden",
      },
      server_error: {
        title: "Serverfehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      unknown_error: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler ist aufgetreten",
      },
      unsaved_changes: {
        title: "Nicht gespeicherte Änderungen",
        description: "Bitte speichere deine Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Ein Konflikt ist aufgetreten",
      },
      noVisionModel: "Kein Video-Vision-Modell konfiguriert",
      inlineVideoSizeLimit:
        "Dieses Video ist zu groß für die Übertragung an das Bildanalysemodell.",
      descriptionFailed: "Videobeschreibung fehlgeschlagen: {{error}}",
      contentRefused:
        "{{model}} hat die Beschreibung dieses Videos verweigert. Diese Modelle können es beschreiben: {{models}}. Bitte den Nutzer, eines davon als Videomodell festzulegen, und versuche es dann erneut.",
      pickedModelUnavailable:
        "Dein Videomodell {{model}} läuft hier gerade nicht. Diese Modelle beschreiben Videos: {{models}}. Wähle eines davon und versuche es erneut.",
      insufficientCredits:
        "Nicht genug Credits. Guthaben: {{balance}}, erforderlich: {{minimum}}",
      balanceCheckFailed: "Kontostand konnte nicht geprüft werden",
      unplayableVideo:
        "Diese Datei enthält kein abspielbares Videobild (nur Ton oder ein Video ohne Frames) und lässt sich deshalb nicht beschreiben. Schick ein MP4 oder WebM mit echten Aufnahmen.",
      stillImageNotVideo:
        "Diese Datei ist ein Standbild, kein Video. Für Bilder nimm describe_image.",
      webPageNotVideo:
        "Dieser Link liefert eine Webseite, keine Videodatei. Gib eine direkte MP4- oder WebM-URL an oder bitte den Nutzer, das Video hochzuladen.",
      creditsFailed: "Credits konnten nicht abgezogen werden",
    },
    success: {
      title: "Video beschrieben",
      description: "Das Video wurde erfolgreich beschrieben",
    },
  },
};
