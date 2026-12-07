import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Einkommen- und Körperschaftsteuererklärung",
  description:
    "Erstellen Sie ein Arbeitsblatt aus Buchungen oder Steueraufzeichnungen und belegen Sie die offenen Angaben.",
  worksheet: "Arbeitsblatt zur Ertragsteuer",
  xmlWithheld:
    "Für dieses Arbeitsblatt steht keine XML-Datei zur Einreichung bereit.",
  instructions: "Amtliche Anleitung",
  download: "Arbeitsblatt herunterladen",
  copy: "Arbeitsblatt kopieren",
  copied: "Arbeitsblatt kopiert",
  copyError: "Arbeitsblatt konnte nicht kopiert werden",
  trace: "Beträge und Quellen",
  remaining: "Vor der Abgabe prüfen",
  template: "Belegvorlage einfügen",
  personalHelp:
    "Nur der aktive Firmeninhaber kann ein persönliches Arbeitsblatt erstellen. Verwenden Sie Belegverweise ohne persönliche Kennnummern.",
  prepare: "Arbeitsblatt erstellen",
  fields: {
    company: "Unternehmen",
    year: "Steuerjahr (Kalenderjahr)",
    taxpayer: "Steuerpflichtige Person oder Gesellschaft",
    kind: "Erklärungsart",
    evidence: "Belegnachweise",
    evidenceHelp:
      "Optionale JSON-Angaben. Verweisen Sie je Betrag auf einen eindeutigen Belegposten. Eine leere Liste mit Prüfverweis bestätigt null. Für Pauschalausgaben geben Sie flat, den Umsatzsteuerstatus none oder partYear und die Belege zum Anspruch und zu gezahlten Beiträgen an.",
  },
  kind: {
    original: "Ersterklärung",
    corrective: "Berichtigung vor Ablauf der Frist",
    supplementary: "Nachträgliche Erklärung nach Fristablauf",
  },
  taxpayer: {
    corporation: "Kapitalgesellschaft",
    self: "Meine Einkünfte aus selbstständiger Tätigkeit",
  },
  errors: {
    forbidden:
      "Sie haben keinen Zugriff auf dieses Unternehmen oder diese steuerpflichtige Person.",
    invalid: "Prüfen Sie den Umfang, die Jahre und doppelte Belegverweise.",
    evidence: "Prüfen Sie Format, Beträge und erforderliche Belegverweise.",
    server: "Das Arbeitsblatt konnte nicht erstellt werden.",
  },
  sources: {
    ledger: "Gebuchte Finanzbuchhaltung",
    register: "Steuerliche Einnahmenaufzeichnungen",
    document: "Belegverweis",
    calculation: "Berechnung",
    law: "Gesetzliche Regelung",
  },
  lines: {
    postedRevenue: "Gebuchte Erträge",
    postedExpenses: "Gebuchte Aufwendungen",
    postedResult: "Gebuchtes Ergebnis",
    profitBeforeTax: "Rechnungslegungsergebnis vor Ertragsteuern",
    adjustment: "Steuerliche Korrektur",
    taxBase: "Bemessungsgrundlage vor Verlustabzug",
    currentLoss: "Steuerlicher Verlust des Jahres",
    priorLoss: "Abziehbarer Verlust aus Vorjahren",
    afterLoss: "Bemessungsgrundlage nach Verlustabzug",
    taxableRevenue: "Steuerpflichtige Einnahmen zur Satzbestimmung",
    corporateRate: "Körperschaftsteuersatz",
    computedTax: "Steuer vor Ermäßigungen und Anrechnung",
    minimumTax: "Anwendbare Mindeststeuer",
    taxAdvances: "Belegte Steuervorauszahlungen",
    settlementBeforeOtherCredits:
      "Saldo vor weiteren Anrechnungen und Sondersteuern",
    cashIncome: "Steuerpflichtige Zahlungseingänge",
    cashExpenses: "Abziehbare Ausgaben laut Aufzeichnungen",
    unclassifiedIncome: "Weitere zuzuordnende Einnahmen",
    flatExpense: "Pauschale Betriebsausgaben",
    paidInsurance: "Gezahlte Pflichtversicherungsbeiträge",
    businessBase: "Bemessungsgrundlage aus Gewerbe vor Freibeträgen",
    businessLoss: "Steuerlicher Verlust aus selbstständiger Tätigkeit",
    businessRate: "Steuersätze für selbstständige Einkünfte",
    businessBracketCeiling:
      "Obergrenze der 19-%-Stufe für selbstständige Einkünfte",
  },
  blockers: {
    ledgerPeriods:
      "Prüfen Sie Buchungsdatum, zugeordnete Periode und Unternehmen für jeden Beleg.",
    ledgerBalance:
      "Gleichen Sie Soll und Haben jeder Buchung in der funktionalen Währung ab.",
    ledgerTaxAccounts:
      "Prüfen Sie die Ertragsteuerkonten sowie Gewinn- oder Verlustübertragungen an Gesellschafter.",
    corporatePeriod:
      "Belegen Sie die genauen Daten des Steuerzeitraums. Die Berechnung deckt den 1. Januar bis zum 31. Dezember ab.",
    cashVatConflict:
      "Gleichen Sie den angegebenen Umsatzsteuerstatus mit den Einträgen des Unternehmens für das ganze Jahr ab.",
    unsupportedCountry:
      "Das Länderprofil liefert Quelldaten. Beschaffen Sie das örtliche Formular und die Steuersätze separat.",
    unsupportedYear:
      "Verwenden Sie Formular und Regeln für das gewählte Jahr. Die slowakische Berechnung gilt für 2025.",
    nonCalendar:
      "Lassen Sie die Erklärung für das abweichende Geschäftsjahr fachlich prüfen.",
    corporateScope:
      "Belegen Sie eine gewöhnliche slowakische Gesellschaft mit Sitz im Land und gesetzlicher doppelter Buchführung.",
    openBooks:
      "Bereinigen Sie Buchungsentwürfe und schließen Sie die Perioden für das ganze Jahr.",
    ledgerReview:
      "Verweisen Sie auf die Abschlussprüfung und bestätigen Sie die Ertragsteuerkonten.",
    mixedCurrency:
      "Stimmen Sie die Währungen und Beträge in funktionaler Währung ab.",
    noLedger:
      "Buchen und prüfen Sie die Ertrags- und Aufwandskonten für das gewählte Jahr.",
    reconciliation:
      "Belegen Sie alle Korrekturen und prüfen Sie Sonderregeln, Vergünstigungen, Auslandsposten und Abzüge.",
    revenueReview:
      "Stimmen Sie die steuerpflichtigen Einnahmen für Zeile 560 getrennt von den Bucherträgen ab.",
    lossReview:
      "Nennen Sie die eingereichten Erklärungen und bestätigen Sie die verbleibenden Verluste oder einen Nullbetrag.",
    lossEligibility:
      "Lassen Sie verfallene, besondere oder unterjährige Verluste prüfen.",
    minimumTaxReview:
      "Belegen Sie die volle oder halbe Mindeststeuer oder die Befreiung.",
    advancesReview:
      "Gleichen Sie Vorauszahlungen und Erstattungen mit Zahlungsbelegen ab. Bestätigen Sie null, falls keine Zahlungen vorliegen.",
    corporateFiling:
      "Lassen Sie Identität, sämtliche Formularabschnitte und Anlagen im amtlichen Portal prüfen.",
    cashReview:
      "Belegen Sie den Steuerpflichtigen, die vollständigen gewerblichen Einkünfte und die Ausgabenmethode.",
    noCashMethod:
      "Prüfen Sie die Jahresmethode und die Zahlungsaufzeichnungen des Unternehmens.",
    cashMethodMismatch:
      "Stimmen Sie Aufzeichnungsmethode und Land vor der Berechnung ab.",
    cashInsuranceOverlap:
      "Verwenden Sie für Pflichtbeiträge eine einzige Quelle, die Aufzeichnungen oder separate Belege.",
    personalEmployment:
      "Erfassen Sie Arbeitslohn und Bescheinigungen über den Steuerabzug nach § 5.",
    personalRentalRoyalties:
      "Prüfen Sie Vermietungs- und Lizenzeinkünfte nach § 6 Abs. 3 und 4.",
    personalCapital: "Prüfen Sie Kapitaleinkünfte nach § 7.",
    personalOther: "Prüfen Sie sonstige steuerpflichtige Einkünfte nach § 8.",
    personalForeignSpecial:
      "Prüfen Sie Auslandseinkünfte, Dividenden und besondere Bemessungsgrundlagen.",
    personalAllowances:
      "Prüfen Sie Freibeträge, Gutschriften, Abzüge, Ermäßigungen und ausländische Steueranrechnungen.",
    personalFiling:
      "Ergänzen Sie Identität, alle persönlichen Abschnitte und Pflichtanlagen im amtlichen Portal.",
    previousReturn:
      "Verweisen Sie auf die letzte Erklärung für dieselbe steuerpflichtige Person oder Gesellschaft und dasselbe Steuerjahr.",
    correctiveFiling:
      "Prüfen Sie die Abgabefrist und vergleichen Sie die Berichtigung mit der letzten Erklärung.",
    supplementaryFiling:
      "Erfassen Sie das Feststellungsdatum und stimmen Sie Änderungen gegen die letzte Festsetzung ab.",
  },
};
