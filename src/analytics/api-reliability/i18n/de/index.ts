import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/de";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  providerOpsMail: {
    outage: "{{model}} schlägt bei {{provider}} fehl",
    outageEvidence:
      "In {{hours}} Stunden wurden {{count}} fehlgeschlagene Anfragen erfasst. Für diese Route ist kein Abschluss bestätigt.",
    outageConcurrency:
      "HTTP 429 beim Anbieter. Das Limit für gleichzeitige Anfragen ist erreicht.",
    outageContext:
      "HTTP 400. Die Anfrage überschreitet das Kontextfenster des Anbieters.",
    outageWorker: "HTTP 546. Die Worker des Anbieters sind ausgelastet.",
    outageStream:
      "Die Antwort des Anbieters endete mit einem Streaming-Fehler.",
    outageHttp: "Der Anbieter meldet HTTP {{status}}.",
    action: "Was jetzt zu tun ist",
    dailySpend: "Tagesverbrauch",
    dailyCap: "Tageslimit",
    remaining: "Verbleibend",
    impact: "Auswirkung",
    zone: "Zeitzone",
    creditAmount: "{{amount}} Credits",
    capHit: "Der Schlüssel für {{provider}} hat sein Tageslimit erreicht",
    lowBalance:
      "Das Guthaben bei {{provider}} reichte für eine Anfrage nicht aus",
    reached:
      "Der Schlüssel für {{provider}} hat {{percent}} seines Tageslimits von {{cap}} erreicht",
    statusCap:
      "Um {{date}} meldete der Anbieter bei einer Anfrage sein Ausgabenlimit (429, api_key_usd_limit).",
    statusPayment:
      "Um {{date}} verweigerte der Anbieter die Reservierung für eine Anfrage (402, insufficient_balance).",
    spent: "Heute verbuchte Ausgaben bei {{provider}}: {{amount}}.",
    recorded: "Heute erfasster Verbrauch des Gab-Kontingents: {{credits}}.",
    gab: "Gab /v1/credits zum Meldezeitpunkt: {{total}} insgesamt ({{plan}} monatlich + {{purchased}} gekauft).",
    gabUnknown: "Gab /v1/credits zum Meldezeitpunkt nicht verfügbar.",
    reported:
      "Gemeldetes Guthaben bei {{provider}}: {{available}} verfügbar{{required}}.",
    required: " (Anfrage benötigte bis zu {{amount}})",
    unavailable: "nicht verfügbar",
    consequence:
      "Beim Erreichen des Limits antwortet der Anbieter bis 00:00 UTC mit 429. /v1-Anfragen erhalten 503 model_overloaded und Chat-Anfragen an betroffene Modelle schlagen fehl.",
    unexpected:
      "Für diesen Schlüssel ist in PROVIDER_DAILY_CAPS kein Tageslimit vorgesehen. Entferne das Limit im Anbieter-Dashboard.",
    raiseCap:
      "Erhöhe das Limit im Anbieter-Dashboard. Aktualisiere anschließend PROVIDER_DAILY_CAPS (derzeit {{cap}} pro Tag) in {{file}}.",
    compare:
      "Vergleiche die Reservierung für die Anfrage mit dem Kontostand. Prüfe, welche Credits dafür verfügbar sind und ob bereits andere Reservierungen laufen.",
    retry:
      "Neue Anfragen überspringen {{provider}} kurzzeitig und prüfen den Anbieter danach erneut. Modelle mit einer anderen Route wechseln dorthin. Andere betroffene Anfragen schlagen ohne Abbuchung fehl.",
    topup:
      "Erhöhe den Schwellwert und Betrag für die automatische Aufladung über die größte Reservierung, oder lade das Konto jetzt auf.",
    checked: "Geprüft um {{date}}.",
    usage:
      "Heute verbuchte Ausgaben bei {{provider}}: {{spent}} von {{cap}} ({{percent}}).",
    ledger:
      "Das Journal verwendet erfasste Anbieterkosten und sonst den Listenpreis vor Aufschlag. Der Zähler des Anbieters kann bereits höher sein.",
  },
  category: "API",
  tags: {
    api: "API",
    reliability: "Zuverlässigkeit",
  },

  get: {
    title: "API-Zuverlässigkeit",
    titleShort: "API-Zuverlässigkeit",
    description:
      "Erfolgsquote, Latenz und Fehlerklassen der /v1-Anfragen, aufgeschlüsselt nach Modell und API-Schlüssel.",
    hours: "Zeitraum (Stunden)",
    since: "Seit",
    empty: "Keine /v1-Anfragen in diesem Zeitraum.",
    successRateHint:
      "Clientfehler (fehlerhafte Anfrage, fehlender Schlüssel, kein Guthaben) fließen nicht in die Erfolgsquote ein.",
    totals: {
      requests: "Anfragen",
      ok: "Erfolgreich",
      successRate: "Erfolgsquote",
      p50Ms: "p50 gesamt",
      p95Ms: "p95 gesamt",
      ttftP50Ms: "p50 erstes Token",
      ttftP95Ms: "p95 erstes Token",
      latency: "p50 / p95 gesamt",
      firstToken: "p50 / p95 erstes Token",
      credits: "Abgerechnete Credits",
    },
    sections: {
      models: "Nach Modell",
      keys: "Nach API-Schlüssel",
      errors: "Fehler nach Klasse",
    },
    columns: {
      model: "Modell",
      provider: "Anbieter",
      key: "API-Schlüssel",
      user: "Konto",
      requests: "Anfragen",
      successRate: "Erfolg",
      p50Ms: "p50",
      p95Ms: "p95",
      ttftP50Ms: "p50 erstes Token",
      ttftP95Ms: "p95 erstes Token",
      retries: "Wiederholungen",
      topErrorClass: "Häufigster Fehler",
      status: "Status",
      errorClass: "Klasse",
      errorCode: "Code",
      count: "Anzahl",
      credits: "Credits",
    },
    success: {
      title: "Bericht geladen",
      description: "/v1-Ergebnisse für den gewählten Zeitraum.",
    },
  },

  cleanup: {
    title: "Alte /v1-Ergebniszeilen löschen",
    titleShort: "Ergebnisbereinigung",
    description:
      "Löscht /v1-Ergebniszeilen, die älter als die Aufbewahrungsfrist sind.",
    taskName: "/v1-Ergebnisbereinigung",
    taskDescription:
      "Täglich: löscht /v1-Ergebniszeilen nach Ablauf der Aufbewahrungsfrist.",
    deleted: "Gelöschte Zeilen",
    retentionDays: "Aufbewahrung (Tage)",
    success: {
      title: "Bereinigung abgeschlossen",
      description: "Alte Ergebniszeilen wurden gelöscht.",
    },
  },

  capAlert: {
    title: "Tageslimit-Warnung für Anbieter",
    titleShort: "Limit-Warnung",
    description:
      "Benachrichtigt das Ops-Team per Mail, sobald ein Anbieterschlüssel 80 % oder 100 % seines täglichen Ausgabenlimits erreicht. Eine Mail pro Anbieter, Schwellenwert und UTC-Tag.",
    taskName: "Tageslimit-Warnung für Anbieter",
    taskDescription:
      "Alle 15 Minuten: gleicht die heutigen Ledger-Ausgaben je Anbieter mit dem Tageslimit seines Schlüssels ab.",
    alertsSent: "Gesendete Warnungen",
    providersChecked: "Geprüfte Anbieter",
    success: {
      title: "Limits geprüft",
      description:
        "Die Anbieterausgaben wurden mit den Tageslimits abgeglichen.",
    },
  },

  errors: {
    validation: {
      title: "Ungültige Eingabe",
      description: "Prüfen Sie die Werte und versuchen Sie es erneut.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Die Anfrage hat den Server nicht erreicht.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melden Sie sich als Admin an, um fortzufahren.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Nur für Admins.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Nichts gefunden.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Die Ergebnisdaten konnten nicht geladen oder geändert werden.",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Etwas Unerwartetes ist passiert.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichern oder verwerfen Sie zuerst Ihre Änderungen.",
    },
    conflict: {
      title: "Konflikt",
      description: "Die Daten wurden inzwischen geändert.",
    },
  },
  figures: {
    title: "API-Zuverlässigkeit",
    description:
      "Wie viele API-Anfragen kamen, wie viele davon erfolgreich waren und wie lange sie dauerten.",
    requests: "API-Anfragen",
    successRate: "Erfolgreiche API-Anfragen",
    slowRequests: "95 % der API-Anfragen sind fertig nach",
    firstToken: "95 % der API-Antworten beginnen nach",
    overTime: "API-Anfragen im Zeitverlauf",
    byModel: "API-Anfragen nach Modell",
    succeeded: "Erfolgreich",
    failed: "Fehlgeschlagen",
    callerError: "Fehler des Aufrufers",
  },
};
