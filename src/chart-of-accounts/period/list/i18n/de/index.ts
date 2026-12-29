import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Buchhaltungsperioden",
    titleShort: "Perioden",
    description:
      "Offene und geschlossene Buchungsperioden vor dem Monatsabschluss prüfen.",
    companyId: {
      label: "Unternehmen",
      description: "Unternehmen, dessen Perioden angezeigt werden sollen",
      placeholder: "Unternehmen wählen",
    },
    response: {
      periods: "Perioden",
      id: "ID",
      name: "Name",
      startDate: "Beginn",
      endDate: "Ende",
      status: "Status",
      closedAt: "Geschlossen am",
    },
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Anmeldung erforderlich",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Unternehmens-ID",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Unzureichende Berechtigungen",
      },
      server: {
        title: "Serverfehler",
        description: "Perioden konnten nicht geladen werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      conflict: { title: "Konflikt", description: "Datenkonflikt" },
      network: {
        title: "Netzwerkfehler",
        description: "Server nicht erreichbar",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Keine Perioden gefunden",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Du hast ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Perioden geladen",
      description: "Buchhaltungsperioden abgerufen",
    },
    widget: {
      empty: "Noch keine Buchungsperioden",
      emptyHint:
        "Öffne eine Periode, bevor du Buchungen erfasst oder einen Monat abschließt.",
      createButton: "Periode erstellen",
    },
  },
  enums: {
    periodStatus: {
      OPEN: "Offen",
      CLOSED: "Geschlossen",
      LOCKED: "Gesperrt",
    },
  },
  title: "Periodenliste",
  description: "Buchhaltungsperioden auflisten",
  category: "Kontenplan",
  tag: "Periode",
};
