import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Kassenbuch",
  description: "Bargeld in der Kasse, mit jeder Ein- und Auszahlung.",
  company: "Unternehmen",
  desk: "Kurzname der Kasse",
  deskHelp:
    "Bis zu 24 Buchstaben, Ziffern oder Bindestriche. Jede Kasse hat pro Währung eigene Belegnummern.",
  desks: "Kassen",
  currency: "Kassenwährung",
  account: "Sachkontonummer",
  cashAccount: "Kassenkonto",
  counterAccount: "Gebucht auf",
  openedOn: "Eröffnet am",
  openingAmount: "Anfangsbestand",
  balance: "Kassenbestand",
  balanceAfter: "Bestand nach Buchung",
  vouchers: "Kassenbelege",
  voucher: "Kassenbeleg",
  page: "Seite",
  previous: "Vorherige Seite",
  next: "Nächste Seite",
  number: "Belegnummer",
  date: "Datum",
  recordedAt: "Erfasst um (UTC)",
  amount: "Betrag",
  reason: "Wofür",
  counterparty: "Von wem oder an wen",
  evidence: "Belegnummer",
  evidenceHelp:
    "Geben Sie zur Eröffnung den Nachweis der Kassenzählung an. Verwenden Sie für jede Zahlung eine eigene Belegreferenz.",
  accountant: "Externe Buchhaltung, die die Eröffnung freigegeben hat",
  acceptedOn: "Freigabedatum",
  acceptance: "Nachweis der externen Freigabe",
  acceptanceTitle: "Freigabe durch die externe Buchhaltung",
  relationship: "Vertrag oder Auftrag",
  relationshipHelp:
    "Verwenden Sie für alle Barzahlungen aus demselben Vertrag oder Schuldverhältnis dieselbe Referenz, auch über Kassen und Währungen hinweg.",
  relationshipTotal: "Vereinbarter Gesamtbetrag (EUR)",
  relationshipTotalHelp:
    "Geben Sie den vollen geschuldeten Betrag an, einschließlich Teilzahlungen und Beträgen außerhalb dieses Kassenbuchs.",
  statutoryAmount: "Für die Obergrenze geprüfter Betrag (EUR)",
  statutoryRule: "Vorschrift zur Barzahlungsgrenze",
  statutoryRateDate: "Datum des amtlichen Wechselkurses",
  statutoryQuote: "Einheiten der Kassenwährung je EUR",
  document: "Rechnungsnummer",
  documentHelp:
    "Geben Sie bei Eingang die Ausgangsrechnung und bei Ausgang die Eingangsrechnung an. Lassen Sie das Feld bei Zahlungen ohne Rechnung frei.",
  fiscalReceipt: "Nummer des externen Fiskalbelegs",
  fiscalHelp:
    "Geben Sie die Nummer des bereits ausgestellten Fiskalbelegs an. Bei Rechnungszahlungen und Buchungen auf ein Erlöskonto ist sie erforderlich.",
  journal: "Buchungssatz",
  postedBy: "Erfasst von",
  record: "Kassenvorgang erfassen",
  recordDescription: "Tragen Sie ein, was Sie bar erhalten oder bezahlt haben.",
  openHelp:
    "Tragen Sie den gezählten Bestand zu Beginn des gewählten Tages ein. Er muss dem bisherigen Saldo des separaten Kassenkontos entsprechen. Eine leere Kasse beginnt bei null.",
  confirm:
    "Ich habe den Kassenbestand geprüft und die Freigabe der externen Buchhaltung dokumentiert.",
  confirmVoucher:
    "Ich habe die Nachweise und die gesamte Vertragssumme geprüft. Zahlung und zugrunde liegender Vorgang fanden in der Slowakei statt. Ein gegebenenfalls erforderlicher Fiskalbeleg liegt bereits vor.",
  saved: "Kassenvorgang gespeichert",
  replayed: "Bereits erfasst",
  emptyDesks: "Noch keine Kasse",
  emptyVouchers: "Für diese Kasse gibt es noch keine Belege",
  chooseAccount: "Konto auswählen",
  review: "Kassenbeleg prüfen",
  submit: "Bestätigen und buchen",
  actions: {
    open: "Kasse eröffnen",
    in: "Bareinnahme",
    out: "Barausgabe",
  },
  errors: {
    unauthorized: "Melden Sie sich an, um das Kassenbuch zu öffnen.",
    validation:
      "Prüfen Sie Datum, Währung, Betrag und die erforderlichen Nachweise.",
    forbidden:
      "Das Kassenbuch steht aktiven Inhabern, Administratoren und Mitgliedern der Buchhaltung dieses Unternehmens zur Verfügung.",
    server: "Die Anfrage zum Kassenbuch konnte nicht abgeschlossen werden.",
    unknown: "Das Kassenbuch hat ein unerwartetes Ergebnis geliefert.",
    conflict:
      "Der Kassenvorgang steht im Widerspruch zu einer vorhandenen Buchung.",
    network:
      "Keine Verbindung zum Kassenbuch. Versuchen Sie es mit derselben Belegreferenz erneut.",
    notFound:
      "Für dieses Unternehmen und diese Währung wurde keine Kasse gefunden.",
    unsaved: "Dieser Kassenvorgang enthält ungespeicherte Änderungen.",
    duplicate:
      "Die Referenz oder Kasse wurde bereits mit anderen Angaben erfasst.",
    chronology:
      "Das Datum darf nicht vor dem letzten Beleg oder der Kasseneröffnung liegen.",
    period: "Öffnen Sie vor der Buchung die Buchungsperiode für dieses Datum.",
    balance: "Die Auszahlung würde zu einem negativen Kassenbestand führen.",
    account:
      "Wählen Sie für dieses Unternehmen ein aktives, bebuchbares Konto des erforderlichen Typs.",
    accountInUse:
      "Dieses Konto gehört bereits zu einer Kasse. Wählen Sie ein separates Konto.",
    carry:
      "Der gezählte Bestand muss dem Saldo vor dem Eröffnungstag entsprechen. Klären Sie zuerst Buchungen ab diesem Datum oder in einer anderen Währung.",
    acceptance:
      "Erfassen Sie Name, Freigabedatum und Nachweis der externen Buchhaltung.",
    rule: "Für diese Zahlung fehlt eine geprüfte Vorschrift oder ein amtlicher Kurs. Die Buchung ist gesperrt.",
    limit:
      "Die Vertragssumme oder die Summe der Barzahlungen übersteigt die Obergrenze oder die angegebene Vertragssumme wurde geändert.",
    document:
      "Prüfen Sie Rechnungsnummer, Währung, offenen Betrag und Sammelkonto. In der funktionalen Währung sind Kundenteilzahlungen und vollständige Lieferantenzahlungen möglich.",
    fiscal:
      "Erfassen Sie vor der Buchung die Nummer des für diese Zahlung ausgestellten Fiskalbelegs.",
    posting:
      "Der Buchungssatz konnte nicht gebucht werden. Prüfen Sie Konten, Periode und Wechselkurs.",
  },
  emptyDesksHint:
    "Zählen Sie Ihr Bargeld und eröffnen Sie damit eine Kasse. Danach tragen Sie hier jede Zahlung ein.",
  whichDesk: "Kasse",
  payment: "Zahlung",
  openingSection: "Kasse",
  moreSection: "Gehört zu einer Rechnung",
  wholeAmount: "Das ist der ganze Betrag des Geschäfts, keine Rate",
  wholeHint:
    "Die Bargeldgrenze zählt alles, was mit demselben Partner vereinbart ist, auch anders bezahlte Teile.",
};
