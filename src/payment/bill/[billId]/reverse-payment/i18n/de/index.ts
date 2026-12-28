import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Lieferantenzahlung stornieren",
  description:
    "Geben Sie den Grund für die Korrektur an. Die ursprüngliche Buchung bleibt im Journal.",
  billId: "Rechnungsreferenz",
  entryId: "Buchungsreferenz der Zahlung",
  date: "Stornodatum",
  reason: "Stornogrund",
  reasonPlaceholder: "Zum Beispiel: Die Bank hat die Überweisung zurückgebucht",
  datePlaceholder: "Heute",
  viewBill: "Rechnung ansehen",
  reversal: "Stornobuchung",
  originalDate: "Zahlungsdatum",
  paymentAmount: "Zahlungsbetrag",
  postingStatus: "Buchungsstatus",
  viewReversal: "Stornobuchung öffnen",
  cancel: "Abbrechen",
  confirmTitle: "Diese Zahlung stornieren?",
  confirm: "Storno buchen",
  success: {
    title: "Zahlung storniert",
    description:
      "Der offene Betrag der Rechnung berücksichtigt jetzt das Storno.",
  },
  noPayments:
    "Zu diesem Beleg gibt es keine gebuchten Zahlungen, die Sie rückgängig machen können.",
  invalidDate: "Wählen Sie ein Datum zwischen dem Zahlungsdatum und heute.",
  noPeriod: "Für dieses Datum gibt es keine offene Buchungsperiode.",
  invalidPayment:
    "Diese Zahlung lässt sich für diese Rechnung nicht stornieren.",
  advanceUsed:
    "Ein Teil der Überzahlung wurde bereits mit einer anderen Rechnung verrechnet. Stornieren Sie zuerst diese Verrechnung.",
  invalidLines:
    "Die gespeicherten Zahlungszeilen sind unvollständig oder gehören zu einer anderen Währung oder Firma.",
  errors: {
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Anmeldung erforderlich",
    },
    validation: {
      title: "Ungültige Eingabe",
      description: "Die Stornoangaben sind ungültig",
    },
    server: {
      title: "Serverfehler",
      description: "Ein interner Serverfehler ist aufgetreten",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Ein unbekannter Fehler ist aufgetreten",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Ein Netzwerkfehler ist aufgetreten",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Zum Stornieren von Zahlungen brauchen Sie die Rolle Buchhaltung",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Rechnung nicht gefunden",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Diese Zahlung ist bereits storniert oder lässt sich nicht stornieren",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Es gibt ungespeicherte Änderungen",
    },
  },
  tags: {
    payment: "zahlung",
    bill: "rechnung",
  },
};
