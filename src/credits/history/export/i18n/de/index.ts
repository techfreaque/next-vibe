import { translations as creditsTranslations } from "@/credits/i18n/de";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  history: {
    get: {
      direction: creditsTranslations.history.get.direction,
      usageKind: creditsTranslations.history.get.usageKind,
      source: creditsTranslations.history.get.source,
      packId: creditsTranslations.history.get.packId,
    },
  },
  enums: {
    historyDirection: creditsTranslations.enums.historyDirection,
    historyUsageKind: creditsTranslations.enums.historyUsageKind,
    historySource: creditsTranslations.enums.historySource,
  },
  category: "Credits",
  tags: {
    credits: "Credits",
    export: "Export",
  },
  get: {
    title: "Credit-Verlauf exportieren (CSV)",
    titleShort: "CSV exportieren",
    description:
      "Lade deinen Credit-Verlauf als CSV-Datei herunter: jede Abbuchung, jeder Kauf, jede Gutschrift und Erstattung mit Datum, Typ, Modell oder Funktion, Betrag und Kontostand danach. Öffnet sich in Excel, Google Sheets und jeder Buchhaltungssoftware. Optional mit Zeitraum und Typfilter. Bis zu 10.000 Zeilen pro Datei.",
    from: {
      label: "Von",
      description: "Erster Tag im Export, JJJJ-MM-TT. Leer lassen für alles.",
    },
    to: {
      label: "Bis",
      description: "Letzter Tag im Export, JJJJ-MM-TT. Leer lassen für heute.",
    },
    timeZone: {
      label: "Zeitzone",
      description:
        "IANA-Zeitzone für die Tage und die Uhrzeiten in der Datei, z. B. Europe/Vienna. Ohne Angabe UTC.",
    },
    typeFilter: {
      label: "Typ",
      description: "Nur Buchungen dieses Typs.",
    },
    targetUserId: {
      label: "Konto-ID (Admin)",
    },
    targetLeadId: {
      label: "Lead-ID (Admin)",
    },
    response: {
      fileName: { content: "Dateiname" },
      csv: { content: "CSV" },
      rowCount: { content: "Zeilen" },
      truncated: { content: "Am Zeilenlimit abgeschnitten" },
    },
    csv: {
      date: "Datum ({{zone}})",
      type: "Typ",
      detail: "Modell oder Funktion",
      amount: "Betrag (Credits)",
      balanceAfter: "Kontostand danach",
      messageId: "Nachrichten-ID",
    },
    widget: {
      intro:
        "Jede Credit-Bewegung in einer Datei. Bereit für Excel, Google Sheets oder deine Buchhaltung.",
      button: "CSV exportieren",
      exporting: "Wird exportiert…",
      download: "CSV herunterladen",
      rows: "{{count}} Zeilen",
      truncated:
        "Bei {{max}} Zeilen abgeschnitten. Wähle einen kürzeren Zeitraum für den Rest.",
      empty: "Keine Credit-Bewegungen in diesem Zeitraum.",
      failed: "Export fehlgeschlagen. Versuch es nochmal.",
      saved: "{{fileName}} in deinem Downloads-Ordner gespeichert.",
    },
    errors: {
      validation: {
        title: "Ungültiger Zeitraum",
        description: "Tage als JJJJ-MM-TT angeben, Von vor Bis.",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Der Server ist nicht erreichbar.",
      },
      unauthorized: {
        title: "Anmeldung erforderlich",
        description: "Melde dich an, um deinen Credit-Verlauf zu exportieren.",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Diesen Verlauf darfst du nicht exportieren.",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Für dieses Konto gibt es keinen Credit-Verlauf.",
      },
      server: {
        title: "Export fehlgeschlagen",
        description: "Der Credit-Verlauf konnte nicht exportiert werden.",
      },
      unknown: {
        title: "Unerwarteter Fehler",
        description: "Beim Export ist etwas schiefgelaufen.",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Speichere oder verwirf zuerst deine Änderungen.",
      },
      conflict: {
        title: "Konflikt",
        description: "Der Export kollidierte mit einer anderen Anfrage.",
      },
      rangeInverted: "Von ({{from}}) liegt nach Bis ({{to}}).",
    },
    success: {
      title: "Export bereit",
      description: "Deine Credit-Verlauf-CSV ist fertig.",
    },
  },
};
