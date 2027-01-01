import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agent",
  tags: {
    models: "Modelle",
  },

  get: {
    title: "Modellkatalog-Scan",
    titleShort: "Katalog-Scan",
    description:
      "Letzter Abgleich aller Anbieter-Modelllisten: neue Modelle, die wir noch nicht anbieten, Preisänderungen, entfernte IDs und angekündigte Abschaltungen. Nur lesend.",
    success: {
      title: "Scan geladen",
      description: "Letzter Modellkatalog-Scan geladen.",
    },
  },

  post: {
    title: "Modellkatalog-Scan starten",
    titleShort: "Scan starten",
    description:
      "Holt jetzt alle Modelllisten und Live-Preise der Anbieter, gleicht sie mit unseren Definitionen ab, speichert den Bericht und schickt ihn an die Ops-Postfächer. Ändert nie Code.",
    fields: {
      force: {
        label: "Auch bei frischem Scan ausführen",
        description:
          "Startet auch dann einen neuen Scan, wenn es von heute schon einen Bericht gibt. Sonst kommt der heutige Bericht zurück.",
      },
      sendEmail: {
        label: "Bericht per E-Mail senden",
        description: "Schickt den Bericht an hi@ und thea@unbottled.ai.",
      },
    },
    success: {
      title: "Scan abgeschlossen",
      description: "Modellkatalog-Scan gespeichert.",
    },
  },

  response: {
    scan: "Scan",
    report: "Bericht",
    history: "Frühere Scans",
    skipped: "Übersprungen (frischer Scan)",
    reportText: "Bericht",
  },

  widget: {
    model: "Modell",
    providerModel: "Anbieter und Modell-ID",
    details: "Details",
    kind: "Typ",
    publishedAt: "Veröffentlicht",
    expiresAt: "Abschaltdatum",
    back: "Zurück",
    runNow: "Jetzt scannen",
    running: "Scan läuft...",
    empty: {
      title: "Noch kein Scan",
      message:
        "Der erste Scan läuft nach Zeitplan. Starte ihn jetzt, um zu sehen, was sich bei den Anbietern geändert hat.",
    },
    skipped:
      'Von heute gibt es schon einen Bericht, daher wurde nichts neu abgerufen. Mit "Auch bei frischem Scan ausführen" startest du einen neuen Scan.',
    scannedAt: "Gescannt",
    newSince: "Neu seit",
    emailedTo: "Gesendet an",
    notEmailed: "Nicht gesendet",
    emailError: "E-Mail fehlgeschlagen",
    metrics: {
      newModels: "Neue Modelle",
      uncensored: "Wirken unzensiert",
      priceChanges: "Preisänderungen",
      missing: "Beim Anbieter weg",
      deprecations: "Abschaltung angekündigt",
      sourceErrors: "Fehlerhafte Quellen",
    },
    sections: {
      newModels: "Neue Modelle bei den Anbietern",
      priceChanges: "Preis- und Kontextabweichungen",
      missing: "Beim Anbieter entfernt",
      deprecations: "Angekündigte Abschaltungen",
      sources: "Quellen",
      history: "Frühere Scans",
    },
    legacy: "Legacy",
    suspect: "verdächtig, Fetcher prüfen",
    uncensored: "unzensiert",
    ok: "ok",
    failed: "fehlgeschlagen",
    models: "Modelle",
    perMillion: "pro 1M",
    context: "Kontext",
  },

  reportEmail: {
    subject:
      "Modellkatalog geprüft am {{date}}: {{new}} neue Modelle, {{changes}} Preisänderungen{{underPriced}}, {{gone}} entfallen",
    since:
      "Neue Modelle bei den Anbietern seit {{date}}. Bei der Prüfung wurden keine Änderungen vorgenommen.",
    underPriced: "{{count}} zu niedrig bepreist",
    belowLive: "Katalogpreis liegt unter dem aktuellen Preis",
    rises: "Preiserhöhungen bis zur nächsten Version",
    riseRates: "alter → neuer Preis",
    riseUnits: {
      tokens: "Eingabe / Ausgabe / Cache, USD pro 1 Mio. Tokens",
      imageTokens: "pro 1 Mio. Bild-Tokens",
      image: "pro Bild",
      clip: "pro Musikstück",
      second: "pro Sekunde",
      character: "pro 1.000 Zeichen",
      request: "pro Anfrage",
    },
    riseCost: "kostet uns bei der jetzigen Nutzung etwa {{cost}} am Tag",
    riseCostUnknown: "Kosten pro Tag nicht bekannt",
    observed: "Katalogpreis liegt unter den gemessenen Kosten",
    observedRow:
      "Der Median pro Anfrage lag beim {{ratio}}-Fachen des Katalogpreises ({{samples}} Anfragen, Summe laut Katalog {{listed}}, geschätzte Kosten {{observed}})",
    additional: "Weitere {{count}} im gespeicherten Bericht",
    fullReport: "Vollständiger Bericht: {{command}}",
    input: "Eingabe",
    output: "Ausgabe",
  },

  task: {
    name: "Modellkatalog-Scan",
    description:
      "Täglich: Modelllisten und Preise der Anbieter mit unserem Katalog abgleichen, Bericht speichern und bei Neuigkeiten versenden.",
  },

  errors: {
    scanFailed: "Modellkatalog-Scan fehlgeschlagen: {{error}}",
    loadFailed: "Modellkatalog-Scan konnte nicht geladen werden: {{error}}",
    server: {
      title: "Serverfehler",
      description:
        "Der Scan konnte nicht abgeschlossen werden. Prüfe die Serverlogs.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Server nicht erreichbar.",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Etwas Unerwartetes ist schiefgelaufen.",
    },
    validation: {
      title: "Ungültige Eingabe",
      description: "Prüfe die Scan-Optionen.",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melde dich als Admin an, um Katalog-Scans zu sehen.",
    },
    forbidden: {
      title: "Nur für Admins",
      description: "Nur Admins können Katalog-Scans sehen oder starten.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Kein Katalog-Scan gefunden.",
    },
    conflict: {
      title: "Konflikt",
      description: "Ein anderer Scan läuft gerade. Versuch es gleich noch mal.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen.",
    },
  },
};
