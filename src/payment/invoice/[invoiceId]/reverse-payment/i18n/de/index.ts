import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Zahlung zurücknehmen",
  description:
    "Für zurückgebuchtes Geld oder eine falsch erfasste Zahlung. Die Rechnung ist danach wieder offen. In der Buchhaltung bleiben beide Einträge sichtbar.",
  invoiceId: "Rechnungsreferenz",
  entryId: "Buchung",
  date: "Zurücknehmen zum",
  reason: "Warum?",
  reasonPlaceholder: "Zum Beispiel: Die Bank hat die Zahlung zurückgebucht",
  datePlaceholder: "Heute",
  viewInvoice: "Rechnung ansehen",
  reversal: "Gegenbuchung",
  originalDate: "Bezahlt am",
  receiptAmount: "Betrag",
  postingStatus: "Buchungsstatus",
  viewReversal: "Gegenbuchung ansehen",
  cancel: "Abbrechen",
  confirmTitle: "Diese Zahlung zurücknehmen?",
  confirm: "Zahlung zurücknehmen",
  success: {
    title: "Zahlung zurückgenommen",
    description: "Die Rechnung ist wieder offen.",
  },
  noPayments:
    "Zu diesem Beleg gibt es keine gebuchten Zahlungen, die Sie rückgängig machen können.",
  invalidDate:
    "Das Stornodatum muss zwischen dem Zahlungseingang und heute liegen.",
  noPeriod: "Für dieses Datum gibt es keine offene Buchungsperiode.",
  invalidReceipt:
    "Dieser Zahlungseingang lässt sich für diese Rechnung nicht stornieren.",
  advanceUsed:
    "Ein Teil der Überzahlung aus diesem Zahlungseingang wurde schon mit einer anderen Rechnung verrechnet. Heben Sie diese Verrechnung zuerst auf.",
  invalidLines:
    "Die gespeicherten Buchungszeilen sind unvollständig oder gehören zu einer anderen Währung oder Firma.",
  errors: {
    unauthorized: {
      title: "Nicht autorisiert",
      description: "Authentifizierung erforderlich",
    },
    validation: {
      title: "Validierungsfehler",
      description: "Ungültige Zahlungsparameter",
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
      description: "Rechnung nicht gefunden",
    },
    conflict: {
      title: "Konflikt",
      description: "Rechnung ist bereits bezahlt oder storniert",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Es gibt ungespeicherte Änderungen",
    },
  },
  tags: { payment: "payment", invoice: "invoice" },
};
