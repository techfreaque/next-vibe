import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    chart: {
      DE_SKR03: "SKR03",
      DE_SKR04: "SKR04",
    },
    country: {
      AT: "Österreich",
      DE: "Deutschland",
      XX: "Anderes Land (Steuersätze selbst festlegen)",
      SK: "Slowakei",
    },
  },
  tags: {
    companies: "unternehmen",
    onboard: "einrichten",
    setup: "einrichtung",
  },
  post: {
    title: "Buchhaltung einrichten",
    titleShort: "Buchhaltung einrichten",
    description:
      "Bereite Bank, Kasse und Steuern vor, damit du Geld und Rechnungen erfassen kannst.",
    companyId: { label: "Unternehmen", description: "Unternehmen" },
    chart: "Kontenrahmen",
    country: {
      genericPreview:
        "Deine allgemeinen Kategorien für Geld werden vorbereitet. Ergänze vor der ersten Rechnung die Steuersätze.",
      regionalPreview:
        "Die Kategorien für dein Geld und die Steuersätze richten sich nach dem Land deines Unternehmens.",
      label: "Land für deine Buchhaltung",
      description:
        "Wähle das Land deines Unternehmens. Ist es hier nicht aufgeführt, wähle „Anderes Land“.",
      placeholder: "Land auswählen",
    },
    period: {
      title: "Zeitraum für deine ersten Buchungen",
      open: "In diesem Zeitraum Geld und Rechnungen erfassen",
      description:
        "Vorgeschlagen wird der aktuelle Monat. Passe die Daten für einen anderen Zeitraum oder ein Geschäftsjahr an.",
      name: "Name des Zeitraums",
      start: "Startdatum",
      end: "Enddatum",
      proposal: "{{name}} ({{start}} bis {{end}})",
      kept: "Deine bisherigen Zeiträume bleiben erhalten.",
      invalid:
        "Gib einen Periodennamen und ein Enddatum am oder nach dem Startdatum ein.",
      opened: "{{name}} ist für Buchungen geöffnet.",
      view: "Buchungsperioden ansehen",
      viewHint: "Prüfe deinen Buchungskalender.",
      createHint: "Wähle den Zeitraum vor der ersten Buchung.",
    },
    errors: {
      validation: { title: "Validierungsfehler", description: "Felder prüfen" },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Anmelden um Unternehmen einzurichten",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Adminrolle erforderlich",
      },
      conflict: {
        title: "Der bestehende Kontenrahmen stammt aus einem anderen Land",
        description:
          "Prüfe den bestehenden Kontenrahmen, bevor du die Vorlage wechselst.",
      },
      profileMismatch:
        "Wähle das Land, das unter der Adresse deines Unternehmens steht. Fehlt es dort, ergänze es zuerst in den Unternehmensangaben.",
      server: {
        title: "Serverfehler",
        description: "Einrichtung konnte nicht abgeschlossen werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      network: { title: "Netzwerkfehler", description: "Verbindung prüfen" },
      notFound: {
        title: "Unternehmen nicht gefunden",
        description: "Dieses Unternehmen existiert nicht",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Buchhaltung eingerichtet",
      description:
        "Der Kontenrahmen ist eingerichtet. Du kannst eine Buchungsperiode eröffnen und Belege anlegen.",
    },
    widget: {
      books: "Bank, Kasse und Steuern vorbereiten",
      setupCounts:
        "Du kannst nun Geld und Rechnungen erfassen. Vorbereitete Buchungskategorien: {{accounts}}. Neue Steuersätze: {{rates}}.",
      invoiceHint:
        "Lege einen Entwurf für dieses Unternehmen an und prüfe ihn vor dem Ausstellen.",
      submit: "Buchhaltung einrichten",
      company: "Unternehmen: {{name}}",
      back: "Zurück",
      cashAndBankReady: "Kassen- und Bankkonten können bebucht werden.",
      nextHint: "Eröffne vor der ersten Buchung eine Buchungsperiode.",
      period: "Buchungsperiode erstellen",
      invoice: "Rechnungsentwurf erstellen",
    },
    response: {
      accountsCreated: "Konten hinzugefügt",
      accountsSkipped: "Vorhandene Konten",
      taxRatesCreated: "Steuersätze hinzugefügt",
      cashAccountId: "Kassenkonto-ID",
      bankAccountId: "Bankkonto-ID",
      success: "Erfolg",
    },
  },
};
