import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Wartung",
  },
  post: {
    title: "Studio-Waisen-Aufräumer",
    titleShort: "Studio-Waisen",
    description:
      "Räumt Studio-Videos, -Songs und -Sounds auf, die nach dem Absturz des Serverprozesses auf „läuft“ hängen. Fragt zuerst den Anbieter: Fertige Aufträge gibt es kostenlos, tote enden als fehlgeschlagen. Berechnet nie etwas.",
    container: {
      title: "Studio-Waisen-Aufräumer",
      description: "Hängende Studio-Läufe ansehen oder abschließen",
    },
    fields: {
      thresholdMinutes: {
        label: "Schwelle (Min.)",
        description: "Nur ältere Einträge; nie unter der längsten Live-Abfrage",
      },
      providerRunningCapMinutes: {
        label: "Abfragelimit für Audio (Min.)",
        description:
          "Musik und Soundeffekte werden bis zu diesem Alter weiter geprüft, solange der Anbieter sie als laufend meldet.",
      },
      batchSize: {
        label: "Max. Einträge",
        description: "Höchstzahl abgeschlossener Einträge pro Lauf",
      },
      dryRun: {
        label: "Probelauf",
        description: "Hängende Einträge nur auflisten, nichts ändern",
      },
    },
    response: {
      candidates: "Hängende Einträge",
      recovered: "Kostenlos nachgeholt",
      waiting: "Warten auf Bestätigung des Anbieters",
      failed: "Als fehlgeschlagen markiert",
      generationIds: "Generierungs-IDs",
      executionTimeMs: "Laufzeit (ms)",
    },
    success: {
      title: "Durchlauf fertig",
      description: "Hängende Studio-Läufe abgeschlossen",
    },
  },
  errors: {
    server: {
      title: "Fehler beim Durchlauf",
      description: "Der Studio-Waisen-Durchlauf ist fehlgeschlagen",
    },
  },
  task: {
    name: "Studio-Waisen-Aufräumer",
    description:
      "Jede Minute: stellt Medien aus Chats fertig, deren Serverprozess endete, und schließt hängende Studio-Läufe ab",
  },
};
