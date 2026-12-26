import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    support: "Support",
  },
  fields: {
    owner: {
      label: "Besitzer",
      description: "Nutzer-ID oder Lead-ID, der die Datei gehört.",
    },
    file: {
      label: "Datei",
      description: "Dateiangabe aus der Liste: Ordner/Name.",
    },
  },
  get: {
    title: "Generierte Dateien eines Nutzers finden",
    titleShort: "Nutzerdateien",
    description:
      "Zeigt gespeicherte Bilder, Videos und Audiodateien eines Nutzers oder Gastes: Zeit, Modell, Größe und Kosten. Keine Prompts, keine Vorschau. Für alle, die bezahlt haben und nicht an ihre Datei kommen.",
    fields: {
      owner: {
        label: "Nutzer, Gast oder Abbuchung",
        description:
          "Nutzer-ID, E-Mail, Lead-ID, Generierungs-ID oder ID der Abbuchung.",
      },
      page: "Seite",
      lookup: "Gefunden über",
      userId: "Nutzer-ID",
      leadId: "Lead-ID",
      sharedLeads: "Geteilte Browser",
      createdAt: "Erstellt",
      kind: "Typ",
      size: "Größe",
      model: "Modell",
      credits: "Credits",
      hidden: "Nicht aufgeführt",
    },
    success: {
      title: "Dateien gefunden",
      description: "Die gespeicherten Dateien stehen unten.",
    },
  },
  post: {
    title: "Link zu einer Nutzerdatei erstellen",
    titleShort: "Dateilink",
    description:
      "Erstellt einen Download-Link zu einer gespeicherten Datei, 7 Tage gültig, zum Weitergeben an den Besitzer. Jeder Link wird mit Admin, Besitzer und Datei protokolliert.",
    fields: {
      url: "Download-Link",
      expiresAt: "Gültig bis",
    },
    success: {
      title: "Link erstellt",
      description:
        "Schick ihn nur dem Besitzer. Wer den Link hat, kann die Datei öffnen.",
    },
  },
  widget: {
    search: "Dateien suchen",
    previous: "Zurück",
    next: "Weiter",
    pageOf: "Seite {{page}} von {{count}}",
    empty: {
      title: "Keine generierten Dateien",
      message:
        "Zu diesem Besitzer oder dieser Abbuchung ist nichts gespeichert. Ältere Dateien findest du über die Abbuchung oft nicht: Such nach Nutzer- oder Lead-ID.",
    },
    sharedHint:
      "In diesen Browsern waren mehrere Konten angemeldet, deshalb fehlen ihre Dateien hier. Such direkt nach der Lead-ID oder der Abbuchung:",
    hidden:
      "{{count}} hochgeladene oder gelöschte Dateien auf dieser Seite sind nicht aufgeführt.",
    createLink: "Link für 7 Tage erstellen",
    copy: "Link kopieren",
    copied: "Kopiert",
    copyFailed:
      "Kopieren fehlgeschlagen. Markier den Link und kopier ihn von Hand.",
    validUntil: "Gültig bis {{date}}",
    byTime: "über die Zeit zugeordnet",
    credits: "{{credits}} Credits",
    unknownModel: "Modell unbekannt",
    privacy: "Nur Metadaten. Was Nutzer erstellen, bleibt privat.",
    allFiles: "Alle Dateien dieses Besitzers",
    lookup: {
      user: "Nutzer",
      lead: "Gast oder Browser",
      generation: "Generierung",
      charge: "Abbuchung",
    },
    kind: {
      image: "Bild",
      video: "Video",
      audio: "Audio",
      other: "Sonstiges",
    },
  },
  errors: {
    unauthorized: {
      title: "Anmeldung nötig",
      description: "Melde dich mit einem Admin-Konto an.",
    },
    forbidden: {
      title: "Nur für Admins",
      description: "Nur Admins können Dateien suchen und Links erstellen.",
    },
    server: {
      title: "Suche fehlgeschlagen",
      description: "Die Ursache steht im Server-Log.",
    },
    unknown: {
      title: "Etwas ist schiefgelaufen",
      description: "Die Ursache steht im Server-Log.",
    },
    validation: {
      title: "Eingabe prüfen",
      description:
        "Gib eine Nutzer-, Lead-, Generierungs- oder Abbuchungs-ID oder eine E-Mail-Adresse ein.",
    },
    notFound: {
      title: "Besitzer nicht gefunden",
      description:
        "Kein Nutzer, Lead, keine Generierung und keine Abbuchung passt dazu.",
    },
    conflict: {
      title: "Datei geändert",
      description: "Such noch einmal, um den aktuellen Stand zu sehen.",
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
    fileNotFound:
      "Diese generierte Datei liegt nicht im Speicher. Vielleicht wurde sie gelöscht.",
    ownerMismatch:
      "Diese Datei gehört nicht diesem Besitzer. Es wurde kein Link erstellt.",
  },
};
