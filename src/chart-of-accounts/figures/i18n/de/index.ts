import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Buchhaltung",
  },
  get: {
    title: "Zahlen der Buchhaltung",
    titleShort: "Zahlen",
    description:
      "Kassen- und Bankbestand, Gewinn und Stand der Bücher als Zahlen für Übersichten.",
    fields: {
      companyId: {
        label: "Unternehmen",
        description: "Unternehmen, für das die Übersicht geladen wird",
      },
      range: "Zeitraum",
      figures: "Nur diese Zahlen",
    },
    figures: {
      cashBalance: {
        label: "Kasse und Bank",
        description: "Gebuchter Bestand aller Kassen- und Bankkonten von heute",
        lastPosted: "Letzte gebuchte Kassen-/Bankbuchung {{timestamp}}",
      },
      profit: {
        label: "Gewinn",
        description:
          "Erträge abzüglich Kosten aus gebuchten Vorgängen bis heute",
      },
      income: {
        label: "Erträge",
        description: "Gebuchte Erträge bis heute",
      },
      costs: {
        label: "Kosten",
        description: "Gebuchte Kosten bis heute",
      },
      resultByMonth: {
        label: "Erträge und Kosten je Monat",
        description: "Gebuchte Erträge, Kosten und Gewinn je Monat",
      },
      books: {
        label: "Stand der Bücher",
        description:
          "Die heute offene Periode und noch nicht gebuchte Entwürfe",
        currentPeriod: "Aktuelle Periode",
        noPeriod: "Keine offene Periode",
        noPeriodHint:
          "Öffnen Sie eine Buchungsperiode, bevor Sie Buchungen erfassen.",
        reviewPeriods: "Prüfen & abschließen",
        drafts: "Entwürfe",
      },
    },
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Anmeldung erforderlich",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Eingaben prüfen",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Kein Zugriff auf dieses Unternehmen",
      },
      server: {
        title: "Serverfehler",
        description: "Übersicht konnte nicht geladen werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      conflict: {
        title: "Konflikt",
        description: "Datenkonflikt",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Server nicht erreichbar",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Unternehmen nicht gefunden",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Sie haben ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Erfolg",
      description: "Übersichtsdaten geladen",
    },
  },
};
