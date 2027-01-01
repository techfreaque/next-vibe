import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "An die Steuerberatung",
  titleShort: "Steuerberatung",
  description:
    "Ein Download mit allen Buchungen, Kunden, Lieferanten und Belegen im DATEV-Format.",
  company: "Firma",
  from: "Von",
  to: "Bis",
  unsupported:
    "DATEV arbeitet mit den Kontenrahmen SKR03 und SKR04. Diese Firma nutzt einen anderen, gib deshalb den Journal-Export weiter.",
  openJournalExport: "Journal-Export öffnen",
  back: "Zurück",
  tag: "DATEV",
  numbersTitle: "Nummern deiner Steuerberatung",
  numbersHint:
    "Frag deine Steuerberatung nach beiden Nummern. Du trägst sie nur einmal ein.",
  consultantNumber: "Beraternummer",
  clientNumber: "Mandantennummer",
  accountLength: "Stellen pro Konto",
  accountLengthHint:
    "Üblich sind 4. Wähle mehr nur, wenn deine Steuerberatung das sagt.",
  save: "Speichern",
  saved: "Gespeichert",
  accountsTitle: "Konten, die deine Steuerberatung nicht kennt",
  accountsHint:
    "Deine Buchhaltung nutzt einige eigene Konten. Sag einmal, auf welches DATEV-Konto jedes gehört. Wenn du unsicher bist, frag deine Steuerberatung.",
  datevAccount: "DATEV-Konto",
  missingTitle: "Bevor du es schickst",
  complete: "Es fehlt nichts.",
  show: "Ansehen",
  missingNumbers: "Die beiden Nummern deiner Steuerberatung fehlen.",
  missingAccounts: "Konten ohne DATEV-Konto: {{count}}",
  missingEuro:
    "Buchungen ohne Betrag in Euro: {{count}}. Trag zuerst den Wechselkurs ein.",
  missingEntries: "In diesem Zeitraum gibt es keine gebuchten Einträge.",
  missingTooMany:
    "Das sind zu viele Buchungen für eine Datei. Wähle einen kürzeren Zeitraum.",
  draftEntries:
    "Buchungen noch im Entwurf: {{count}}. Sie sind nicht im Download.",
  openBills:
    "Eingangsrechnungen noch nicht freigegeben: {{count}}. Sie sind nicht im Download.",
  draftInvoices:
    "Rechnungen noch im Entwurf: {{count}}. Sie sind nicht im Download.",
  billsWithoutFile:
    "Eingangsrechnungen ohne Beleg: {{count}}. Deine Steuerberatung wird danach fragen.",
  withoutPartner:
    "Buchungen ohne Kunde oder Lieferant: {{count}}. Sie kommen auf das Sammelkonto „Diverse“.",
  separateTax:
    "Buchungen, deren Steuer nicht zu den Beträgen passt: {{count}}. Sie werden Zeile für Zeile übergeben. Sag deiner Steuerberatung Bescheid.",
  rounding:
    "DATEV rechnet die Steuer selbst aus. Durch Rundung kann sie insgesamt um {{amount}} abweichen.",
  postedSince:
    "Buchungen seit der letzten Übergabe dieses Zeitraums: {{count}}",
  contentsTitle: "Im Download",
  bookings: "Buchungen",
  partners: "Kunden und Lieferanten",
  documents: "Belege",
  contentsHint:
    "Die ZIP-Datei enthält drei DATEV-Dateien (Buchungen, Kunden und Lieferanten, Kontennamen) und eine zweite ZIP-Datei mit den Belegen für DATEV Belege online.",
  prepare: "Download erstellen",
  preparing: "Download wird erstellt",
  download: "Datei speichern",
  ready:
    "Die Datei ist fertig. Speichere sie und schick sie deiner Steuerberatung.",
  blocked: "Ergänze zuerst oben, was fehlt.",
  historyTitle: "Bisher übergeben",
  exportTitle: "DATEV-Dateien erstellen",
  exportDescription:
    "Erstellt die DATEV-Dateien eines Zeitraums und merkt sich die Übergabe.",
  settingsTitle: "Nummern der Steuerberatung speichern",
  settingsDescription:
    "Speichert die Nummern der Steuerberatung und auf welches DATEV-Konto die eigenen Konten der Firma gehören.",
  filename: "Dateiname",
  contents: "Datei",
  invalidRange:
    "Der Zeitraum muss in einem Geschäftsjahr liegen und nach seinem Beginn enden.",
  wrongAccount: "{{account}} ist kein DATEV-Konto. Gib vier Ziffern ein.",
  numbersFull: "Für Kunden oder Lieferanten sind keine Kontonummern mehr frei.",
  documentFailed:
    "Der Beleg zu {{number}} ließ sich nicht lesen, deshalb wurde nichts erstellt. Öffne ihn und prüf ihn.",
  tooLarge:
    "Die Belege dieses Zeitraums sind größer als 60 MB. Wähle einen kürzeren Zeitraum.",
  errorInvalid: "Prüf deine Eingaben.",
  errorForbidden: "Du brauchst in dieser Firma die Rechte für die Buchhaltung.",
  errorNotFound: "Diese Firma wurde nicht gefunden.",
  errorServer: "Das hat nicht geklappt. Versuch es noch einmal.",
  errorUnsaved: "Deine Änderungen sind noch nicht gespeichert.",
  importTitle: "Buchungen der Steuerberatung eintragen",
  importDescription:
    "Liest eine DATEV-Datei mit Buchungen (EXTF) von deiner Steuerberatung, zeigt jede Buchung und trägt sie ein, sobald du zustimmst.",
  importSection: "Buchungen von deiner Steuerberatung",
  importSectionHint:
    "Hast du eine DATEV-Datei mit Abschlussbuchungen oder Löhnen bekommen? Prüf sie hier und trag sie ein.",
  importFile: "DATEV-Datei",
  importFileHint:
    "Der Buchungsstapel deiner Steuerberatung als Base64. Der Name beginnt meist mit EXTF_Buchungsstapel.",
  importChoose: "Datei auswählen",
  importOther: "Andere Datei auswählen",
  importDrop: "Heißt meist EXTF_Buchungsstapel….csv",
  importEnter: "Buchungen eintragen",
  importEntering: "Buchungen werden eingetragen",
  importEntered: "Eingetragen",
  importKnown: "Schon in deinen Büchern: {{count}}. Sie werden ausgelassen.",
  importNewAccounts: "Diese Konten kommen neu in deinen Kontenplan:",
  importDone: "Die Buchungen stehen in deinen Büchern: {{count}}",
  importShow: "Buchungen ansehen",
  importCheck: "Prüfung der Datei",
  importRows: "Buchungen in der Datei",
  importMore: "Zu sehen sind die ersten {{count}}.",
  importTaxNote:
    "Die Steuer aus diesen Buchungen kommt nicht in deine Umsatzsteuer-Voranmeldung. Klär mit deiner Steuerberatung, wer sie meldet.",
  importOpenItems:
    "Zahlungen in der Datei gleichen keine offenen Rechnungen aus. Ordne sie bei der Bank zu.",
  importDay: "Datum",
  importText: "Text",
  importDebit: "Soll",
  importCredit: "Haben",
  importAmount: "Betrag",
  importTax: "Steuer",
  importNotDatev:
    "Das ist keine DATEV-Datei. Bitte deine Steuerberatung um den Buchungsstapel im DATEV-Format.",
  importOtherKind:
    "Diese DATEV-Datei enthält {{kind}}, keine Buchungen. Bitte deine Steuerberatung um den Buchungsstapel.",
  importTooMany:
    "Eine Datei darf höchstens {{max}} Buchungen enthalten. Bitte um kürzere Zeiträume.",
  importBlocked:
    "Diese Buchungen lassen sich noch nicht eintragen. Prüf die Datei, dann siehst du warum.",
  importTooLarge: "Die Datei ist größer als 4 MB.",
  issueClient:
    "Die Datei gehört zu einem anderen Mandanten ({{values}}). Prüf, ob es deine ist.",
  issueChart:
    "Die Datei nutzt {{values}}, deine Bücher den anderen Kontenrahmen. Bitte deine Steuerberatung um eine Datei in deinem.",
  issueImported: "Diese Datei hast du schon eingetragen.",
  issueUnreadable: "Zeilen ohne gültigen Betrag, Konto oder Datum: {{values}}",
  issueEuro: "Zeilen in fremder Währung ohne Betrag in Euro: {{values}}",
  issueAccounts:
    "Diese Konten fehlen in deinen Büchern: {{values}}. Leg sie im Kontenplan an und wähl die Datei dann noch einmal aus.",
  issueKeys:
    "Steuerschlüssel, die wir nicht eintragen können, Zeile (Schlüssel): {{values}}. Bitte deine Steuerberatung, diese Zeilen mit eigenen Steuerkonten zu schicken.",
  issuePeriod: "Für diese Tage ist kein Buchungszeitraum offen: {{values}}",
};
