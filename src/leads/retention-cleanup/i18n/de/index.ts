import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Wartung",
  },
  post: {
    title: "Lead-Aufbewahrungsbereinigung",
    titleShort: "Leads bereinigen",
    description:
      "Löscht Besucherdaten (IP, User-Agent, Gerät) samt Sitzungen, wenn ein Besucher 12 Monate inaktiv war und nie ein Konto hatte. Newsletter-Abonnenten, bezahlte Credits, CRM-Kontakte und veröffentlichte Inhalte bleiben immer erhalten.",
    container: {
      title: "Lead-Aufbewahrungsbereinigung",
      description: "Bereinigung ausführen oder testen",
    },
    fields: {
      batchSize: {
        label: "Max. Löschungen",
        description:
          "Höchstzahl gelöschter Leads pro Lauf. Der Rest folgt im nächsten Lauf.",
      },
      dryRun: {
        label: "Testlauf",
        description: "Nur zählen, nichts löschen",
      },
    },
    response: {
      cutoff: "Stichtag",
      leadsScanned: "Leads geprüft",
      eligibleLeads: "Leads zur Löschung",
      leadsDeleted: "Leads gelöscht",
      sessionsDeleted: "Sitzungen gelöscht",
      relatedRowsDeleted: "Abhängige Einträge gelöscht",
      skippedAccountLinked: "Behalten: mit Konto verknüpft",
      skippedNotGuest: "Behalten: kein reiner Besucherdatensatz",
      skippedNewsletter: "Behalten: Newsletter-Abonnent",
      skippedPaidCredits: "Behalten: bezahlte Credits",
      skippedCrm: "Behalten: CRM-Kontakt",
      skippedPublished: "Behalten: veröffentlichte Inhalte",
      skippedRecentActivity: "Behalten: in den letzten 12 Monaten aktiv",
      skippedComponentTooLarge: "Behalten: Lead-Gruppe zu groß",
      skippedChanged: "Behalten: während des Laufs geändert",
      deferred: "Auf nächsten Lauf verschoben",
      failed: "Fehlgeschlagen",
      scanComplete: "Prüfung abgeschlossen",
      executionTimeMs: "Laufzeit (ms)",
    },
    success: {
      title: "Bereinigung abgeschlossen",
      description: "Lead-Aufbewahrungsprüfung beendet",
    },
  },
  errors: {
    scheduledOnly:
      "Nur der geplante Lead-Aufbewahrungsjob in der Produktionsumgebung darf Leads löschen.",
    failed: "Lead-Aufbewahrungsbereinigung fehlgeschlagen: {{error}}",
    server: {
      title: "Bereinigungsfehler",
      description: "Lead-Aufbewahrungsbereinigung fehlgeschlagen",
    },
  },
  task: {
    name: "Lead-Aufbewahrungsbereinigung",
    description:
      "Tägliches Löschen von Besucherdaten, die seit 12 Monaten inaktiv sind und nie zu einem Konto wurden",
  },
};
