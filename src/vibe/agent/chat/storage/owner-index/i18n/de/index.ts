import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Wartung",
  },
  post: {
    title: "Dateibesitzer-Index aufbauen",
    titleShort: "Besitzer-Index aufbauen",
    description:
      "Durchsucht alle gespeicherten Dateien und hält fest, welchem Konto oder Gast jede gehört. So findet eine Kontolöschung die Dateien ohne kompletten Speicherscan. Ein Probelauf zählt nur Dateien ohne Eintrag.",
    container: {
      title: "Dateibesitzer-Index",
      description: "Fehlende Besitzereinträge zählen oder schreiben",
    },
    fields: {
      dryRun: {
        label: "Probelauf",
        description: "Dateien ohne Besitzereintrag zählen, nichts schreiben",
      },
    },
    response: {
      namespacesScanned: "Ordner durchsucht",
      filesScanned: "Dateien durchsucht",
      ownedFiles: "Dateien mit Besitzer",
      missingRows: "Fehlende Besitzereinträge",
      rowsWritten: "Einträge geschrieben",
      scanComplete: "Scan vollständig",
      executionTimeMs: "Laufzeit (ms)",
    },
    success: {
      title: "Index aufgebaut",
      description: "Scan des Besitzer-Index abgeschlossen",
    },
  },
  errors: {
    failed: "Aufbau des Besitzer-Index fehlgeschlagen: {{error}}",
    server: {
      title: "Fehler beim Indexaufbau",
      description: "Der Besitzer-Index konnte nicht aufgebaut werden",
    },
  },
};
