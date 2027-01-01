import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Berichtigte Rechnung ist da",
  description:
    "Trag die berichtigte Rechnung des Lieferanten ein. Die Vorsteuer geht dann im richtigen Monat zurück.",
  billId: "Rechnung",
  documentNumber: "Nummer der berichtigten Rechnung",
  documentNumberPlaceholder: "Wie auf dem Beleg",
  receivedOn: "Angekommen am",
  amount: "Vorsteuer, die zurückgeht",
  bookedOn: "Gebucht am",
  submit: "Berichtigung buchen",
  back: "Zurück",
  openBill: "Rechnung öffnen",
  success: {
    title: "Berichtigung gebucht",
    description:
      "Sie zählt in der Umsatzsteuererklärung des Monats, in dem sie gebucht ist.",
  },
  waiting: {
    title: "Berichtigte Rechnung fehlt noch",
    text: "Der Nachlass des Lieferanten senkt deine Vorsteuer. {{amount}} gehen in dem Monat zurück, in dem seine berichtigte Rechnung ankommt. Kommt keine, werden sie zum {{date}} gebucht.",
  },
  booked: {
    withDocument:
      "{{amount}} Vorsteuer am {{date}} zurückgegeben, mit der berichtigten Rechnung {{number}}.",
    withoutDocument:
      "{{amount}} Vorsteuer am {{date}} zurückgegeben. Bis dahin kam keine berichtigte Rechnung.",
  },
  nothingWaiting: "Bei dieser Rechnung ist keine Berichtigung offen.",
  invalidDay: "Wähle einen Tag zwischen der Zahlung am {{date}} und heute.",
  closedPeriod:
    "Die Vorsteuer gehört zum {{date}}, aber diese Periode ist geschlossen. Öffne sie wieder und buche die Berichtigung dann noch einmal.",
  overdue: {
    title: "Überfällige Vorsteuer berichtigen",
    description:
      "Bucht die Vorsteuer von Skonti und Ausbuchungen, deren berichtigte Rechnung nicht rechtzeitig kam.",
    booked: "Gebuchte Berichtigungen",
    blocked: "Wegen geschlossener Periode offen",
  },
  errors: {
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Anmeldung erforderlich",
    },
    validation: {
      title: "Ungültige Eingabe",
      description: "Trag die Nummer und den Tag ein, an dem der Beleg ankam",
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
      description: "Für Berichtigungen brauchst du die Rolle Buchhaltung",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Rechnung nicht gefunden",
    },
    conflict: {
      title: "Konflikt",
      description: "Bei dieser Rechnung ist keine Berichtigung offen",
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
