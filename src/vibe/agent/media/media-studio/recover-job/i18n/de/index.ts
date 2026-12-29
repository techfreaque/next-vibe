import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Medienauftrag nachholen",
  action: "Nachholen",
  description:
    "Holt Videos, Songs oder Sounds ab, die der Anbieter erst fertigstellte, als wir schon aufgegeben hatten. Die Datei landet kostenlos im Studio-Verlauf des Nutzers.",
  tags: {
    studio: "Medienstudio",
  },
  fields: {
    generationId: {
      label: "Studio-Generierungs-ID",
      description: "ID der fehlgeschlagenen oder hängenden Studio-Generierung.",
    },
    recovered: { label: "Nachgeholt" },
    url: { label: "Gespeicherte Datei" },
    bytes: { label: "Größe" },
    attempts: { label: "Antworten der Anbieter" },
  },
  states: {
    ready: "fertig, nachgeholt",
    running: "läuft noch",
    failed: "beim Anbieter fehlgeschlagen",
    noRetriever: "keine Abruf-Schnittstelle angebunden",
  },
  result: {
    yes: "Ja",
    no: "Nein",
    noRoutes: "Für dieses Modell ist im Katalog kein Anbieter hinterlegt.",
  },
  success: {
    title: "Anbieter abgefragt",
    description: "Die Antwort des Anbieters zu diesem Auftrag steht unten.",
  },
  errors: {
    unauthorized: {
      title: "Anmeldung nötig",
      description: "Melde dich mit einem Admin-Konto an.",
    },
    forbidden: {
      title: "Nur für Admins",
      description: "Nur Admins können Medienaufträge nachholen.",
    },
    server: {
      title: "Nachholen fehlgeschlagen",
      description: "Die Ursache steht im Server-Log.",
    },
    unknown: {
      title: "Nachholen fehlgeschlagen",
      description: "Die Ursache steht im Server-Log.",
    },
    validation: {
      title: "Ungültige ID",
      description: "Gib die UUID einer Studio-Generierung ein.",
    },
    notFound: {
      title: "Generierung nicht gefunden",
      description: "Keine Studio-Generierung hat diese ID.",
    },
    conflict: {
      title: "Bereits fertig",
      description: "Diese Generierung hat ihre Datei schon.",
    },
    network: {
      title: "Netzwerkfehler",
      description:
        "Die Anfrage kam nicht beim Server an. Versuch es noch einmal.",
    },
    unsaved: {
      title: "Ungespeicherte Änderungen",
      description: "Sende das Formular ab oder verwirf es zuerst.",
    },
    alreadyCompleted: {
      description: "Diese Generierung ist bereits abgeschlossen.",
    },
    noProviderJob: {
      description:
        "Diese Generierung hat keine Auftrags-ID des Anbieters, also lässt sie sich dort nicht abfragen.",
    },
    unsupportedKind: {
      description:
        "Nachholen geht nur für Video-, Musik- und Sound-Generierungen.",
    },
  },
};
