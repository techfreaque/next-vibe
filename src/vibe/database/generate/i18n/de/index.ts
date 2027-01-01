import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Datenbankoperationen",
  tag: "migration",
  post: {
    title: "Migrationen generieren",
    titleShort: "Migrationen generieren",
    description: "Drizzle-Migrationsdateien aus Schema-Änderungen generieren",
    form: {
      title: "Generierungskonfiguration",
      description: "Optionen für die Migrationsgenerierung konfigurieren",
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Parameter",
      },
      network: {
        title: "Generierung fehlgeschlagen",
        description: "drizzle-kit generate fehlgeschlagen",
        detail: "drizzle-kit generate fehlgeschlagen: {{error}}",
        exitCode: "drizzle-kit generate mit Code {{code}} beendet",
        unanswered:
          'drizzle-kit ist an einer Frage stehen geblieben (neue oder umbenannte Spalte?) und hat nichts geschrieben. Starte vibe dgen in einem Terminal und beantworte sie. Eine umbenannte Spalte behält in der Datenbank ihren Namen: text("old_name").',
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      forbidden: {
        title: "Verboten",
        description: "Unzureichende Berechtigungen",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Ressourcen nicht gefunden",
      },
      server: { title: "Serverfehler", description: "Interner Serverfehler" },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler ist aufgetreten",
      },
      conflict: {
        title: "Konflikt",
        description: "Konflikt erkannt",
        versionBefore:
          "Die Migration ist geschrieben, aber die vorherige Version läuft damit nicht:\n{{problems}}\nBeim Ausrollen und nach einem Rückweg teilen sich beide Versionen die Datenbank. Behalte alte Spalten und Schlüssel und gib neuen Pflichtspalten einen Standardwert. Entferne etwas erst, wenn kein Server und kein aufbewahrtes Image es mehr nutzt, und schreibe das in die Datei: -- contract: <Grund>",
      },
    },
    success: {
      title: "Generierung erfolgreich",
      description: "Migrationsdateien erfolgreich generiert",
    },
  },
  fields: {
    success: { title: "Erfolgsstatus" },
    output: { title: "Ausgabe" },
    duration: { title: "Dauer (ms)" },
  },
};
