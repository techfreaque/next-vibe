import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    vibeSense: "vibe-sense",
  },
  post: {
    title: "Verlängerung binnen 1 h abgeschaltet",
    titleShort: "Verlängerung aus < 1 h",
    description:
      "Neue Abos, deren Käufer innerhalb von 1 Stunde nach dem Kauf gekündigt oder die Verlängerung abgeschaltet hat, pro Kauftag. Geteilt durch neue Abos ergibt den Anteil. Nur Kundenwunsch; ohne unvollständige Checkouts und Admin-Konten.",
    fields: {
      resolution: {
        label: "Auflösung",
        description: "Berechnungszeitrahmen",
      },
      range: {
        label: "Bereich",
        description: "Abzufragender Zeitraum",
      },
      lookback: {
        label: "Rückblick",
        description: "Extra Balken vor Bereichsstart",
      },
      result: {
        label: "Verlängerung binnen 1 h aus",
        description: "Ausgabe-Zeitreihe",
      },
      meta: {
        label: "Meta",
        description: "Knotenausführungsmetadaten",
      },
    },
    success: {
      title: "Schnelle Abschaltungen berechnet",
      description: "Reihe der schnellen Abschaltungen zurückgegeben",
    },
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      forbidden: {
        title: "Verboten",
        description: "Administratorzugang erforderlich",
      },
      server: {
        title: "Serverfehler",
        description: "Abfrage fehlgeschlagen",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Anfrageparameter",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Nicht gefunden",
      },
      conflict: {
        title: "Konflikt",
        description: "Konflikt",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkanfrage fehlgeschlagen",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Änderungen zuerst speichern",
      },
    },
  },
};
