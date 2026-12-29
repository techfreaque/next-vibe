import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Whop-Sandbox-Listener",
  titleShort: "Whop-Sandbox-Listener",
  description:
    "Leitet Ereignisse der Whop-Sandbox an den lokalen Webhook weiter.",
  tags: {
    whop: "Whop",
    cli: "CLI",
    webhook: "Webhook",
  },
  form: {
    fields: {
      checkouts: {
        label: "Checkout-IDs",
        description:
          "Nur die angegebenen, durch Kommas getrennten Checkout-IDs wiederherstellen.",
      },
      command: {
        label: "Befehl",
      },
      events: {
        label: "Ereignistypen",
        description:
          "Optionale Liste von Whop-Ereignissen, durch Kommas getrennt.",
      },
      port: {
        label: "Lokaler Port",
        description: "Port des Entwicklungsservers.",
      },
    },
  },
  errors: {
    validation: {
      title: "Ungültige Optionen",
      description:
        "Gib unterstützte Whop-Ereignistypen durch Kommas getrennt ein.",
    },
    network: {
      title: "Verbindung fehlgeschlagen",
      description:
        "Die Whop-Sandbox konnte nicht abgefragt werden (HTTP {{status}}).",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description:
        "Verwende einen Entwicklungsserver und Zugangsdaten der Whop-Sandbox.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Verwende einen Entwicklungsserver und Zugangsdaten der Whop-Sandbox.",
    },
    notFound: {
      title: "Listener nicht verfügbar",
      description:
        "Setze WHOP_SANDBOX_API_KEY und WHOP_SANDBOX_WEBHOOK_SECRET.",
    },
    serverError: {
      title: "Listener fehlgeschlagen",
      description:
        "Der lokale Status des Whop-Listeners konnte nicht aktualisiert werden.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description:
        "Der lokale Status des Whop-Listeners konnte nicht aktualisiert werden.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Listener beendet",
    },
    conflict: {
      title: "Listener läuft bereits",
      description: "Auf Port {{port}} läuft bereits ein Whop-Listener.",
    },
    sandboxOnly:
      "Verwende einen Entwicklungsserver und Zugangsdaten der Whop-Sandbox.",
    credentials: "Setze WHOP_SANDBOX_API_KEY und WHOP_SANDBOX_WEBHOOK_SECRET.",
    events: "Gib unterstützte Whop-Ereignistypen durch Kommas getrennt ein.",
    running: "Auf Port {{port}} läuft bereits ein Whop-Listener.",
    state:
      "Der lokale Status des Whop-Listeners konnte nicht aktualisiert werden.",
    account:
      "Das Whop-Sandbox-Konto konnte nicht gelesen werden (HTTP {{status}}).",
    poll: "Die Whop-Sandbox konnte nicht abgefragt werden (HTTP {{status}}).",
  },
  success: {
    title: "Listener beendet",
    description: "Whop-Sandbox-Listener beendet.",
  },
  status: {
    filtered:
      "Whop-Sandbox lauscht auf Port {{port}} für die ausgewählten Checkouts.",
    conflict:
      "Mehrere bezahlte Sandbox-Checkouts müssen vor der Wiederherstellung geprüft werden: {{checkouts}}.",
    started: "Whop-Sandbox lauscht auf Port {{port}}.",
    snapshots:
      "Whop-Sandbox lauscht auf Port {{port}} über Zahlungen und Mitgliedschaften (Webhook-Registrierung oder -Abfrage ergab HTTP {{status}}).",
    stopped: "Whop-Sandbox-Listener beendet.",
    missingBody:
      "Eine Whop-Zustellung hat keinen lesbaren Inhalt. Zahlungen und Mitgliedschaften werden geprüft.",
    event: "{{event}} {{id}} → HTTP {{status}}",
    unreachable: "{{event}} {{id}} → keine lokale Webhook-Bestätigung",
  },
};
