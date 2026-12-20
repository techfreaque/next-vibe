import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Rückerstattung zum Schutz vor Kartenmissbrauch",
  description:
    "Alle Zahlungen eines Kontos oder ausgewählte Zahlungen erstatten. Die betroffenen Abos enden. Übrige Credits aus diesen Käufen entfallen.",
  account: "Konto-ID",
  payments: "Zahlungs-IDs",
  resume: "Vorgangs-ID zum Fortsetzen",
  validation:
    "Gib eine Konto-ID, eine Liste mit Zahlungs-IDs oder eine Vorgangs-ID ein.",
  confirm: "Rückerstattung bestätigen",
  case: "Erstattungsvorgang",
  complete: "Rückerstattung abgeschlossen",
  pending: "Einige Schritte sind noch offen",
  mailSent: "Kundenmail versendet",
  mailPending: "Kundenmail steht noch aus",
  mailUnconfirmed: "Zustellung der Kundenmail unbestätigt",
  email: {
    subject: "Wir haben deine Kartenzahlung erstattet",
    refunded:
      "Zum Schutz vor Kartenbetrug prüfen wir jede Kartenzahlung. Bei dieser Zahlung konnten wir nicht bestätigen, dass sie von der Person stammt, der die Karte gehört. Deshalb haben wir dir den vollen Betrag von {{amount}} erstattet.",
    refundedAndEnded:
      "Zum Schutz vor Kartenbetrug prüfen wir jede Kartenzahlung. Bei dieser Zahlung konnten wir nicht bestätigen, dass sie von der Person stammt, der die Karte gehört. Deshalb haben wir dir den vollen Betrag von {{amount}} erstattet und das damit bezahlte Abo beendet.",
    options:
      "Das ist kein Vorwurf. Wenn es deine Karte war, kannst du in deinem Konto Einspruch einlegen und deine Identität nachweisen. Du kannst sofort mit Kryptowährung bezahlen oder den kostenlosen Tarif weiter nutzen.",
    crypto: "Mit Kryptowährung bezahlen",
    appeal: "Einspruch mit Ausweis einlegen",
  },
};
