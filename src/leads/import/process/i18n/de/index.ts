import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  import: {
    process: {
      tag: "Importverarbeitung",
      post: {
        title: "Importaufträge verarbeiten",
        titleShort: "Import verarbeiten",
        description: "Ausstehende CSV-Importaufträge verarbeiten",
        container: {
          title: "Importverarbeitungskonfiguration",
          description: "Importverarbeitungsparameter konfigurieren",
        },
        fields: {
          maxJobsPerRun: {
            label: "Max. Aufträge pro Durchlauf",
            description:
              "Maximale Anzahl der zu verarbeitenden Aufträge pro Durchlauf",
          },
          maxRetriesPerJob: {
            label: "Max. Wiederholungen pro Auftrag",
            description: "Maximale Anzahl der Wiederholungen pro Auftrag",
          },
          dryRun: {
            label: "Testlauf",
            description: "Ausführen ohne Änderungen vorzunehmen",
          },
          selfTaskId: {
            label: "Eigene Task-ID",
            description:
              "Interne Task-ID zur Selbstbereinigung nach der Verarbeitung",
          },
        },
        response: {
          jobsProcessed: "Verarbeitete Aufträge",
          totalRowsProcessed: "Verarbeitete Zeilen gesamt",
          successfulImports: "Erfolgreiche Importe",
          failedImports: "Fehlgeschlagene Importe",
        },
        errors: {
          unauthorized: {
            title: "Nicht autorisiert",
            description: "Authentifizierung erforderlich",
          },
          forbidden: {
            title: "Verboten",
            description: "Zugriff verweigert",
          },
          server: {
            title: "Serverfehler",
            description:
              "Beim Verarbeiten der Importe ist ein Fehler aufgetreten",
          },
          unknown: {
            title: "Unbekannter Fehler",
            description: "Ein unbekannter Fehler ist aufgetreten",
          },
          validation: {
            title: "Validierungsfehler",
            description: "Ungültige Anfrageparameter",
          },
        },
        success: {
          title: "Importverarbeitung abgeschlossen",
          description: "Importaufträge erfolgreich verarbeitet",
        },
      },
    },
  },
};
