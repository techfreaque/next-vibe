import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  tags: {
    image: "Bild",
    vision: "Vision",
    ai: "KI",
  },
  post: {
    title: "Bild beschreiben",
    titleShort: "Bild beschreiben",
    dynamicTitle: "Beschreiben: {{filename}}",
    description:
      "Erfahre in Worten, was ein Bild zeigt. Das Vision-Modell aus deinen Einstellungen sieht es sich an.",
    aiDescription:
      "Beschreibe ein Bild mit dem Vision-Modell aus deinen Einstellungen. Kopiere Dateipfade Zeichen für Zeichen aus einer imageUrl, videoUrl, audioUrl oder fileUrl, die dir gezeigt wurde; tippe oder rekonstruiere nie eine Datei-ID. Es nimmt nur fileUrl und context: Es gibt kein Feld model, und ein Aufruf kann kein anderes Modell wählen.",
    fileUrl: {
      label: "Bild-URL",
      description:
        "Erforderliche Bild-URL oder Pfad. Kopiere den genauen Anhangspfad, Cortex-Pfad, die imageUrl oder die direkte HTTP(S)-Bild-URL (keine Webseite) zeichengenau; rufe describe_image nicht ohne Bildadresse auf.",
    },
    context: {
      label: "Kontext",
      description: "Optionaler Kontext zur Steuerung der Beschreibung",
      placeholder: "Beschreibe dieses Bild mit Fokus auf...",
    },
    submitButton: {
      label: "Bild beschreiben",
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
        description:
          "Lade das Bild hoch oder gib einen direkten Link zu einem öffentlich zugänglichen Bild an.",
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
        description: "Das Bild wurde nicht gefunden",
      },
      remoteDownloadTimedOut:
        "Das Bild konnte nicht rechtzeitig heruntergeladen werden. Lade es hoch oder sende einen anderen direkten Link zur Originaldatei.",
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
      noVisionModel: "Kein Bild-Vision-Modell konfiguriert",
      descriptionFailed: "Bildbeschreibung fehlgeschlagen: {{error}}",
      contentRefused:
        "{{model}} hat die Beschreibung dieses Bildes verweigert. Diese Modelle können es beschreiben: {{models}}. Bitte den Nutzer, eines davon als Bildmodell festzulegen, und versuche es dann erneut.",
      pickedModelUnavailable:
        "Dein Bildmodell {{model}} läuft hier gerade nicht. Diese Modelle beschreiben Bilder: {{models}}. Wähle eines davon und versuche es erneut.",
      insufficientCredits:
        "Nicht genug Credits. Guthaben: {{balance}}, erforderlich: {{minimum}}",
      balanceCheckFailed: "Kontostand konnte nicht geprüft werden",
      creditsFailed: "Credits konnten nicht abgezogen werden",
    },
    success: {
      title: "Bild beschrieben",
      description: "Das Bild wurde erfolgreich beschrieben",
    },
  },
};
