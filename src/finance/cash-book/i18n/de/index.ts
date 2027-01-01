import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Kassenbuch",
  description: "Bargeld in der Kasse, mit jeder Ein- und Auszahlung.",
  tillDutyTitle: "Für Firmen ohne elektronische Kasse",
  tillDuty:
    "Ab dem {{date}} brauchst du eine elektronische Kasse mit zertifizierter Sicherheitseinrichtung (TSE), wenn du im Jahr mehr als {{turnover}} umsetzt und davon mindestens {{cash}} bar einnimmst. Dieses Kassenbuch ersetzt sie nicht.",
  company: "Unternehmen",
  desk: "Name der Kasse",
  deskHelp: "Zum Beispiel LADEN. Der Name steht auf jedem Kassenbeleg.",
  deskFormat:
    "Nur Buchstaben ohne Umlaute, Ziffern und Bindestriche, höchstens 24 Zeichen, keine Leerzeichen.",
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
  evidenceHelp: "Die Nummer auf dem Beleg. Jeder Beleg zählt nur einmal.",
  countEvidence: "Zählbeleg",
  accountant: "Geprüft von",
  acceptedOn: "Geprüft am",
  acceptance: "Nachweis, zum Beispiel ein unterschriebenes Blatt",
  acceptanceTitle: "Jemand anders hat die Zählung geprüft",
  relationship: "Vertrag oder Auftrag",
  relationshipHelp:
    "Verwende für alle Barzahlungen aus demselben Vertrag oder Schuldverhältnis dieselbe Referenz, auch über Kassen und Währungen hinweg.",
  relationshipTotal: "Vereinbarter Gesamtbetrag (EUR)",
  relationshipTotalHelp:
    "Gib den vollen geschuldeten Betrag an, einschließlich Teilzahlungen und Beträgen außerhalb dieses Kassenbuchs.",
  statutoryAmount: "Für die Obergrenze geprüfter Betrag (EUR)",
  statutoryRule: "Vorschrift zur Barzahlungsgrenze",
  statutoryRateDate: "Datum des amtlichen Wechselkurses",
  statutoryQuote: "Einheiten der Kassenwährung je EUR",
  document: "Rechnungsnummer",
  documentHelp:
    "Gib bei einem Zahlungseingang die Ausgangsrechnung an, bei einem Zahlungsausgang die Eingangsrechnung. Lass das Feld bei Zahlungen ohne Rechnung frei.",
  fiscalReceipt: "Nummer des externen Fiskalbelegs",
  fiscalHelp:
    "Gib die Nummer des bereits ausgestellten Fiskalbelegs an. Bei Rechnungszahlungen und Buchungen auf ein Erlöskonto ist sie Pflicht.",
  journal: "Buchungssatz",
  postedBy: "Erfasst von",
  record: "Kassenvorgang erfassen",
  recordDescription: "Trag ein, was du bar erhalten oder bezahlt hast.",
  openHelp:
    "Zähl das Bargeld und trag ein, wie viel in der Kasse liegt. Noch nichts drin? Dann trag 0 ein.",
  confirm: "Ich habe das Bargeld gezählt, und der Betrag stimmt.",
  confirmVoucher: "Der Beleg liegt vor, und der Betrag stimmt.",
  saved: "Kassenvorgang gespeichert",
  opened: "Die Kasse {{desk}} ist eröffnet",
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
    unauthorized: "Melde dich an, um das Kassenbuch zu öffnen.",
    validation:
      "Prüfe Datum, Währung, Betrag und die erforderlichen Nachweise.",
    forbidden:
      "Das Kassenbuch steht aktiven Inhabern, Administratoren und Mitgliedern der Buchhaltung dieses Unternehmens zur Verfügung.",
    server: "Die Anfrage zum Kassenbuch konnte nicht abgeschlossen werden.",
    unknown: "Das Kassenbuch hat ein unerwartetes Ergebnis geliefert.",
    conflict:
      "Der Kassenvorgang steht im Widerspruch zu einer vorhandenen Buchung.",
    network:
      "Das Kassenbuch ist nicht erreichbar. Versuch es mit derselben Belegreferenz erneut.",
    notFound:
      "Für dieses Unternehmen und diese Währung wurde keine Kasse gefunden.",
    unsaved: "Dieser Kassenvorgang enthält ungespeicherte Änderungen.",
    duplicate:
      "Die Referenz oder Kasse wurde bereits mit anderen Angaben erfasst.",
    chronology:
      "Das Datum darf nicht vor dem letzten Beleg oder der Kasseneröffnung liegen.",
    period: "Öffne vor der Buchung die Buchungsperiode für dieses Datum.",
    balance: "In der Kasse sind nur {{amount}}.",
    account:
      "Wähle für dieses Unternehmen ein aktives Konto des erforderlichen Typs, auf das du buchen kannst.",
    accountInUse:
      "Dieses Konto gehört bereits zu einer Kasse. Wähle ein separates Konto.",
    carry:
      "In deinen Büchern stehen bis zu diesem Tag {{books}} Bargeld, gezählt hast du {{counted}}. Zähl noch einmal nach oder erfass zuerst die Zahlungen, die fehlen.",
    carryLater:
      "Auf diesem Kassenkonto gibt es schon Buchungen ab diesem Tag oder in einer anderen Währung. Wähl einen späteren Tag oder ein anderes Kassenkonto.",
    acceptance:
      "Trag ein, wer die Zählung wann geprüft hat und womit du das belegst. Oder lass alle drei Felder leer.",
    rule: "Für diesen Tag fehlt der amtliche Wechselkurs. Ohne ihn lässt sich die Zahlung nicht buchen.",
    limit:
      "Je Geschäft sind höchstens {{amount}} in bar erlaubt. Diese Zahlung liegt darüber, oder das Geschäft hatte vorher einen anderen Gesamtbetrag.",
    document:
      "Diese Zahlung passt nicht zur Rechnung. Wähle eine freigegebene Eingangsrechnung und zahle genau den offenen Betrag, oder eine offene Ausgangsrechnung und nimm höchstens den offenen Betrag ein.",
    fiscal:
      "Erfasse vor der Buchung die Nummer des Fiskalbelegs für diese Zahlung.",
    posting:
      "Die Buchung ist fehlgeschlagen. Prüfe Konten, Buchungsperiode und Wechselkurs.",
    wholeAmount:
      "Trag den Gesamtbetrag des Geschäfts ein. Danach richtet sich die Bargeldgrenze.",
  },
  emptyDesksHint:
    "Zähl dein Bargeld und eröffne die Kasse mit diesem Bestand. Trag danach hier jede Zahlung ein.",
  actionQuestion: "Was möchtest du eintragen?",
  noCashAccount:
    "Jede Kasse braucht ein eigenes Kassenkonto in den Büchern, und deine sind schon vergeben.",
  addCashAccount: "Kassenkonto anlegen",
  whichDesk: "Kasse",
  chooseDesk: "Kasse auswählen",
  payment: "Zahlung",
  openingSection: "Kasse",
  wholeAmount: "Das ist der ganze Betrag des Geschäfts, keine Rate",
  wholeHint:
    "Je Geschäft sind höchstens {{amount}} in bar erlaubt. Anders bezahlte Teile zählen mit.",
  confirmFiscal:
    "Der Beleg liegt vor, und der Betrag stimmt. Ist ein Beleg der eKasa nötig, gibt es ihn schon.",
  cashLimit: "Bargeldgrenze je Geschäft (EUR)",
  bill: "Eingangsrechnung",
  invoice: "Ausgangsrechnung",
};
