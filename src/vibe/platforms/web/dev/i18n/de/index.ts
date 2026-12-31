import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "System Server",
  enum: {
    framework: {
      next: "Next.js",
      tanstack: "TanStack/Vite",
    },
  },
  post: {
    title: "Titel",
    titleShort: "Dev-Server",
    description:
      "Startet den Entwicklungsserver. Jeder Ordner hat je Website einen Atlas- und einen Hermes-Server: Ein neuer Start ersetzt ihn. Standardport ist 3000 für Atlas und 3002 für Hermes. Belegt ihn eine andere Instanz oder ein anderes Programm, sind es 10 mehr: 3010, 3020.",
    form: {
      title: "Konfiguration",
      description: "Parameter konfigurieren",
    },
    response: {
      title: "Antwort",
      description: "Antwortdaten",
    },
    fields: {
      debug: {
        title: "Debug-Modus",
        description: "Debug-Modus für ausführliche Ausgabe aktivieren",
      },
      skipDbSetup: {
        title: "DB-Setup überspringen",
        description:
          "Datenbankeinrichtung überspringen, Verbindungen zu Instanzen bleiben zu",
      },
      skipNextCommand: {
        title: "Next-Befehl überspringen",
        description: "Next.js-Entwicklungsserver nicht starten",
      },
      skipDbReset: {
        title: "DB-Reset überspringen",
        description: "Datenbank-Reset-Operation überspringen",
      },

      port: {
        title: "Port",
        description:
          "Port für diesen Start. Ist er belegt, nimmt der Server einen um 10 höheren.",
      },
      skipGeneratorWatcher: {
        title: "Generator-Watcher überspringen",
        description: "Automatischen Code-Generator-Watcher überspringen",
      },
      watch: {
        title: "Quelldateien beobachten",
        description:
          "Geänderte Quelldateien neu laden. Auf false setzen, wenn die Instanz Tools aus einem Verzeichnis bedient, das andere Agenten bearbeiten; Codeänderungen greifen dann erst nach einem Neustart.",
      },
      generatorWatcherInterval: {
        title: "Generator-Intervall",
        description: "Intervall für Generator-Watcher in Millisekunden",
      },
      skipTaskRunner: {
        title: "Task-Runner überspringen",
        description:
          "Keine geplanten Aufgaben (Verbindungen zu Instanzen öffnen trotzdem: skipDbSetup)",
      },
      skipMigrations: {
        title: "Migrationen überspringen",
        description: "Datenbankmigrationen überspringen",
      },
      skipMigrationGeneration: {
        title: "Migrationsgenerierung überspringen",
        description: "Automatische Migrationsgenerierung überspringen",
      },
      skipSeeding: {
        title: "Seeding überspringen",
        description: "Datenbank-Seeding mit Anfangsdaten überspringen",
      },
      framework: {
        title: "Framework",
        description: "Frontend-Framework/Bundler",
      },
      profile: {
        title: "Profiling",
        description:
          "Profiling aktivieren: setzt NEXT_TURBOPACK_TRACING=1 (Trace-Datei unter .next/dev/trace-turbopack) und NEXT_CPU_PROF=1 (schreibt .cpuprofile beim Beenden)",
      },
      success: {
        title: "Erfolg",
      },
      output: {
        title: "Ausgabe",
      },
      duration: {
        title: "Dauer",
      },
      serverUrl: {
        title: "Server-URL",
      },
      databaseStatus: {
        title: "Datenbankstatus",
      },
      processes: {
        title: "Prozesse",
      },
      errors: {
        title: "Fehler",
      },
    },
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Anfrageparameter",
      },
      server: {
        title: "Serverfehler",
        description: "Interner Serverfehler",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler ist aufgetreten",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkfehler aufgetreten",
      },
      forbidden: {
        title: "Verboten",
        description: "Zugriff verboten",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Ressource nicht gefunden",
      },
      conflict: {
        title: "Konflikt",
        description: "Datenkonflikt aufgetreten",
      },
    },
    success: {
      title: "Erfolg",
      description: "Vorgang erfolgreich abgeschlossen",
    },
  },
};
