import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Wartung",
  },
  post: {
    title: "Speicherbereinigung",
    titleShort: "Speicherbereinigung",
    description:
      "Löscht gespeicherte Dateien gelöschter Konten und abgelaufener Gastbesucher. Arbeitet die Löschwarteschlange ab und tut nichts, wenn sie leer ist.",
    container: {
      title: "Speicherbereinigung",
      description: "Löschwarteschlange prüfen oder ausführen",
    },
    fields: {
      auditOwnerIndex: {
        label: "Eigentümerindex prüfen",
        description:
          "Speicher nach Dateien durchsuchen, die der Eigentümerindex bei vorgemerkten Löschungen übersehen hat",
      },
      dryRun: {
        label: "Probelauf",
        description: "Passende Dateien zählen, ohne sie zu löschen",
      },
    },
    response: {
      pendingJobs: "Offene Aufträge",
      completedJobs: "Abgeschlossene Aufträge",
      namespacesScanned: "Durchsuchte Namensräume",
      filesMatched: "Passende Dateien",
      bytesMatched: "Passende Bytes",
      filesDeleted: "Gelöschte Dateien",
      bytesDeleted: "Gelöschte Bytes",
      failed: "Fehlgeschlagen",
      scanComplete: "Scan vollständig",
      executionTimeMs: "Laufzeit (ms)",
    },
    success: {
      title: "Bereinigung fertig",
      description: "Speicherbereinigung abgeschlossen",
    },
  },
  errors: {
    failed: "Speicherbereinigung fehlgeschlagen: {{error}}",
    server: {
      title: "Bereinigungsfehler",
      description: "Speicherbereinigung fehlgeschlagen",
    },
  },
  task: {
    auditName: "Prüfung der Dateilöschung",
    auditDescription:
      "Vorgemerkte Löschungen auf Dateien prüfen, die der Eigentümerindex übersehen hat",
    name: "Speicherbereinigung",
    description:
      "Löscht alle 15 Minuten gespeicherte Dateien gelöschter Konten und abgelaufener Gäste",
  },
};
