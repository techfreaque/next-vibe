import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Ausgabe eintragen",
  description:
    "Sag, wofür und wie viel du bezahlt hast. Gebucht wird von selbst.",
  fields: {
    company: "Unternehmen",
    amount: "Wie viel?",
    amountHelp: "Was du insgesamt bezahlt hast, mit Umsatzsteuer.",
    purpose: "Wofür war das?",
    purposePlaceholder: "Zum Beispiel Parken, Porto, Kaffee",
    account: "Art der Kosten",
    accountHelp: "Ohne Angabe entscheidet der Text der Ausgabe.",
    paidFrom: "Bezahlt aus",
    paidFromHelp: "Kasse oder Bankkonto. Ohne Angabe die Kasse.",
    date: "Wann?",
    dateHelp: "Ohne Angabe heute.",
    taxRate: "Umsatzsteuer auf dem Beleg",
    taxRateHelp:
      "Der Satz auf dem Beleg, 0,19 für 19 %. Steht keiner drauf, lass 0 stehen.",
    taxUnclaimed: "Keine Umsatzsteuer zurückfordern",
    taxOther: "Anderer Satz",
    receipt: "Beleg (optional)",
    receiptHelp: "Foto oder PDF des Belegs.",
    receiptName: "Dateiname des Belegs",
    receiptType: "Dateityp des Belegs",
    corrects: "Korrigiert Buchung",
    correctsHelp:
      "Die falsche Buchung. Sie wird storniert und durch diese ersetzt.",
  },
  account: {
    fits: "„{{purpose}}“ zählt zu dieser Kostengruppe. Du kannst sie ändern.",
    general: "Nicht sicher? Das hier passt für die meisten kleinen Ausgaben.",
  },
  paidFrom: {
    cash: "Kasse",
    bank: "Bank",
    bankTitle: "Steht die Zahlung auch auf deinem Kontoauszug?",
    bankHint: "Dann ordne sie unter Bank zu. Sonst zählt sie doppelt.",
    openBank: "Zur Bank",
  },
  booking: {
    title: "So wird gebucht",
    tax: "Umsatzsteuer, die du zurückbekommst",
    full: "Mehrere Kosten oder Konten auf einmal? Zur vollständigen Buchung",
  },
  submit: "Ausgabe buchen",
  saved: "Ausgabe gebucht",
  savedMessage: "{{amount}} für {{purpose}}, bezahlt aus {{account}}.",
  view: "Buchung ansehen",
  another: "Noch eine eintragen",
  correct: {
    title: "Ausgabe korrigieren",
    description:
      "Ändere, was falsch ist, und speichere. Die alte Buchung wird storniert und bleibt sichtbar.",
    submit: "Korrektur speichern",
    saved: "Korrigiert auf {{amount}}",
    savedMessage:
      "Der alte Betrag zählt jetzt nicht mehr. Öffne die Ausgabe, um beide Beträge zu sehen.",
    oldReceipt:
      "Der Beleg bleibt bei der alten Buchung. Füge hier nur einen neuen hinzu.",
  },
  result: {
    entryNumber: "Buchungsnummer",
    currency: "Währung",
    receiptProblem: "Beleg nicht gespeichert",
  },
  receipt: {
    tooLarge: "Die Datei ist zu groß. Höchstens {{size}} sind möglich.",
    unreadable: "Die Datei ließ sich nicht lesen. Wähle sie noch einmal aus.",
  },
  errors: {
    amount: "Gib ein, was du bezahlt hast, zum Beispiel 12,50.",
    purpose: "Schreib in ein, zwei Worten, wofür das war.",
    account: "Wähle, welche Art von Kosten das ist.",
    paidFrom: "Wähle Kasse oder Bank.",
    period:
      "Für diesen Tag ist keine Buchungsperiode offen. Wähle einen Tag in einem offenen Monat.",
    cashBook:
      "Die Kasse {{desk}} hat ein eigenes Kassenbuch. Trag die Zahlung dort ein.",
    noTaxAccount:
      "In deinen Büchern fehlt ein Konto für Vorsteuer. Stell die Umsatzsteuer auf 0 % oder leg das Konto an.",
    noCash: "In deinen Büchern gibt es noch keine Kasse und kein Bankkonto.",
    unauthorized: "Melde dich an, um eine Ausgabe einzutragen.",
    validation: "Prüf die markierten Felder.",
    forbidden:
      "Ausgaben eintragen dürfen nur Inhaber, Admins und die Buchhaltung.",
    server: "Das hat nicht geklappt. Es wurde nichts gebucht.",
    conflict: "Diese Buchung lässt sich hier nicht korrigieren.",
    network: "Keine Verbindung. Es wurde nichts gebucht.",
    notFound: "Nicht gefunden.",
    unsaved: "Du hast ungespeicherte Änderungen.",
  },
};
