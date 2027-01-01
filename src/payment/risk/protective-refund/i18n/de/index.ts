import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Rückerstattung zum Schutz vor Kartenmissbrauch",
  description:
    "Alle Zahlungen eines Kontos oder ausgewählte Zahlungen erstatten. Die betroffenen Abos enden. Übrige Credits aus diesen Käufen entfallen.",
  account: "Konto-ID",
  payments: "Zahlungs-IDs",
  reason: "Grund",
  reasonHint:
    "Warum das Geld zurückgeht. Der Grund bleibt beim Vorgang gespeichert.",
  reasonMissing: "Gib an, warum das Geld zurückgeht.",
  reasons: {
    threeCountries:
      "Karte, Rechnungsadresse und IP lagen in drei Ländern, ohne 3D Secure.",
    newBuyerAccounts:
      "Nach diesem Kauf versuchte jemand eine andere Karte über ein anderes Whop-Profil.",
    cardTesting:
      "Nach diesem Kauf probierte das Konto mehrere andere Karten unter verschiedenen Namen aus.",
    unusedPlanPack:
      "Zu einem neuen, kaum genutzten Abo wurde ein Credit-Paket gekauft.",
    blockedCard:
      "Die Karte gehört zu einem Konto, das für Kartenzahlungen gesperrt ist.",
    issuerFlag:
      "Die Bank oder der Karteninhaber hat eine Zahlung dieses Kontos gemeldet.",
  },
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
  byHand: {
    title: "Von Hand erstattet",
    description:
      "Trage eine Krypto-Erstattung ein, die du schon aus dem Wallet geschickt hast. Sie wird gebucht, die Credits werden entfernt und der Fall geschlossen. Hier wird kein Geld verschickt.",
    payment: "Zahlungs-ID",
    amount: "Zurückgeschickter Betrag",
    amountHint: "In der Währung der Zahlung.",
    reference: "Transaktions-ID",
    referenceHint: "Die ID deiner Überweisung auf der Blockchain.",
    submit: "Erstattung eintragen",
    saved: "Erstattung eingetragen",
    recordedBy: "Eingetragen von",
    errorTitle: "Erstattung nicht eingetragen",
    notOpen:
      "Zu dieser ID gibt es keine offene Krypto-Zahlung in einer vorsorglichen Erstattung.",
    tooMuch: "Der Betrag ist höher als die Zahlung.",
    referenceUsed:
      "Diese Transaktions-ID gehört schon zu einer anderen Erstattung.",
    notSaved:
      "Die Erstattung konnte nicht eingetragen werden. Versuche es mit derselben Transaktions-ID noch einmal.",
  },
  email: {
    paymentSubject: "Wir haben deine Zahlung erstattet",
    paymentRefunded: "Wir haben dir {{amount}} zurückgeschickt.",
    paymentRefundedAndEnded:
      "Wir haben dir {{amount}} zurückgeschickt und das damit bezahlte Abo beendet.",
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
