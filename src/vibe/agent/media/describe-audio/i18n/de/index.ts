import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Audio",
    analysis: "Analyse",
    ai: "KI",
  },
  post: {
    title: "Audio beschreiben",
    titleShort: "Audio beschreiben",
    dynamicTitle: "Anhören: {{filename}}",
    description:
      "Erfahre, was in einer Aufnahme gesagt oder gespielt wird und ob sie sauber klingt.",
    aiDescription:
      "Hört eine Audiodatei mit einem audiofähigen KI-Modell an und liefert eine schriftliche Beschreibung: was gesagt wird, Stimmen, Musik, Geräusche, dazu eine Qualitätsprüfung (dumpfer oder matter Klang, Übersteuerung, Rauschen, Artefakte, Klicks, abgeschnittene Wörter) mit Zeitstempeln und einem Urteil in einem Satz. Gut, um Text-zu-Sprache-Clips zu prüfen, bevor du sie mit concat_audio zusammenfügst. Übergib fileUrl: die exakte audioUrl einer Datei, die hier erstellt oder hochgeladen wurde, oder einen direkten HTTP(S)-Audiolink. Mit context sagst du, worauf geachtet werden soll. Abgerechnet zum Tokenpreis des Modells. Kopiere Dateipfade Zeichen für Zeichen aus einer imageUrl, videoUrl, audioUrl oder fileUrl, die dir gezeigt wurde; tippe oder rekonstruiere nie eine Datei-ID. Es nimmt nur fileUrl und context: Es gibt kein Feld model, und ein Aufruf kann kein anderes Modell wählen.",
    fileUrl: {
      label: "Audio-URL",
      description:
        "Die Audiodatei: eine audioUrl oder ein Anhangspfad aus diesem Chat oder ein direkter Link zu einer Audiodatei. Eine Seite mit Player (Spotify, SoundCloud, YouTube) ist keine Datei.",
    },
    context: {
      label: "Worauf achten",
      description:
        "Optional: lenkt die Prüfung, etwa auf ein bestimmtes Problem",
      placeholder: "Prüfe, ob die Stimme dumpf klingt...",
    },
    submitButton: {
      label: "Audio beschreiben",
      loadingText: "Hört zu...",
    },
    response: {
      text: "Beschreibung",
      model: "Verwendetes Modell",
      creditCost: "Verbrauchte Credits",
    },
    errors: {
      authenticatedAudioLink:
        "Lade die Audiodatei hier hoch und verwende den Upload-Link oder gib einen direkten Audio-Link an, der ohne Anmeldung funktioniert.",
      validation_failed: {
        title: "Link prüfen",
        description: "Gib einen gültigen Audiolink an",
      },
      network_error: {
        title: "Netzwerkfehler",
        description: "Das Audiomodell ist nicht erreichbar",
      },
      unauthorized: {
        title: "Anmeldung nötig",
        description: "Melde dich an, um dieses Tool zu nutzen",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Du darfst dieses Tool nicht nutzen",
      },
      not_found: {
        title: "Audio nicht gefunden",
        description:
          "Die Audiodatei wurde nicht gefunden oder gehört nicht dir",
      },
      server_error: {
        title: "Serverfehler",
        description: "Beim Anhören des Audios ist etwas schiefgelaufen",
      },
      unknown_error: {
        title: "Unbekannter Fehler",
        description: "Das Audio ließ sich nicht beschreiben",
      },
      unsaved_changes: {
        title: "Ungespeicherte Änderungen",
        description: "Speichere zuerst deine Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Eine andere Anfrage hat das gleichzeitig geändert",
      },
      noVisionModel: "Für dieses Konto ist kein Audiomodell eingerichtet",
      audioPayloadTooLarge:
        "Die Audiodatei ist für {{model}} zu groß. Lade eine kleinere Datei hoch oder verwende einen kürzeren Ausschnitt.",
      descriptionFailed: "Das Audio ließ sich nicht beschreiben: {{error}}",
      contentRefused:
        "{{model}} hat die Beschreibung dieser Audiodatei verweigert. Diese Modelle können sie beschreiben: {{models}}. Bitte den Nutzer, eines davon als Audiomodell festzulegen, und versuche es dann erneut.",
      pickedModelUnavailable:
        "Dein Audiomodell {{model}} läuft hier gerade nicht. Diese Modelle beschreiben Audio: {{models}}. Wähle eines davon und versuche es erneut.",
      insufficientCredits:
        "Nicht genug Credits. Guthaben: {{balance}}, benötigt: {{minimum}}",
      balanceCheckFailed: "Dein Credit-Guthaben ließ sich nicht prüfen",
      creditsFailed: "Die Credits ließen sich nicht abbuchen",
    },
    success: {
      title: "Audio beschrieben",
      description: "Das hat das Modell gehört",
    },
  },
};
