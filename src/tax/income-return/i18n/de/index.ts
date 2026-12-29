import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Einkommen- und Körperschaftsteuererklärung",
  description:
    "Erstelle ein Arbeitsblatt aus Buchungen oder Steueraufzeichnungen und belege die fehlenden Angaben.",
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
    "Nur der aktive Firmeninhaber kann ein persönliches Arbeitsblatt erstellen. Verwende Belegverweise ohne persönliche Kennnummern.",
  prepare: "Arbeitsblatt erstellen",
  fields: {
    company: "Unternehmen",
    year: "Steuerjahr (Kalenderjahr)",
    taxpayer: "Steuerpflichtige Person oder Gesellschaft",
    kind: "Erklärungsart",
    evidence: "Belegnachweise",
    evidenceHelp:
      "Die JSON-Angaben sind optional. Verweise je Betrag auf einen eindeutigen Belegposten. Eine leere Liste mit Prüfverweis bestätigt null. Gib für Pauschalausgaben flat, den Umsatzsteuerstatus none oder partYear und die Belege zum Anspruch und zu gezahlten Beiträgen an.",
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
      "Du hast keinen Zugriff auf dieses Unternehmen oder diese steuerpflichtige Person.",
    invalid:
      "Prüfe den Umfang, die Jahre und ob Belegverweise doppelt vorkommen.",
    evidence:
      "Prüfe das Format, die Beträge und die erforderlichen Belegverweise.",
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
      "Prüfe für jeden Beleg das Buchungsdatum, die zugeordnete Periode und das Unternehmen.",
    ledgerBalance:
      "Gleiche Soll und Haben jeder Buchung in der funktionalen Währung ab.",
    ledgerTaxAccounts:
      "Prüfe die Ertragsteuerkonten sowie Gewinn- oder Verlustübertragungen an Gesellschafter.",
    corporatePeriod:
      "Belege die genauen Daten des Steuerzeitraums. Die Berechnung deckt den 1. Januar bis zum 31. Dezember ab.",
    cashVatConflict:
      "Gleiche den angegebenen Umsatzsteuerstatus mit den Einträgen des Unternehmens für das ganze Jahr ab.",
    unsupportedCountry:
      "Das Länderprofil liefert die Ausgangsdaten. Besorg dir das örtliche Formular und die Steuersätze separat.",
    unsupportedYear:
      "Verwende das Formular und die Regeln für das gewählte Jahr. Die slowakische Berechnung gilt für 2025.",
    nonCalendar:
      "Lass die Erklärung für das abweichende Geschäftsjahr fachlich prüfen.",
    corporateScope:
      "Belege, dass es sich um eine reguläre slowakische Gesellschaft mit Sitz im Land und gesetzlicher doppelter Buchführung handelt.",
    openBooks:
      "Bereinige die Buchungsentwürfe und schließe die Buchungsperioden für das ganze Jahr ab.",
    ledgerReview:
      "Verweise auf die Abschlussprüfung und bestätige die Ertragsteuerkonten.",
    mixedCurrency:
      "Gleiche die Währungen und Beträge in funktionaler Währung ab.",
    noLedger:
      "Buche und prüfe die Ertrags- und Aufwandskonten für das gewählte Jahr.",
    reconciliation:
      "Belege alle Korrekturen und prüfe Sonderregeln, Vergünstigungen, Auslandsposten und Abzüge.",
    revenueReview:
      "Gleiche die steuerpflichtigen Einnahmen für Zeile 560 getrennt von den Erträgen laut Buchhaltung ab.",
    lossReview:
      "Nenne die eingereichten Erklärungen und bestätige die verbleibenden Verluste oder einen Nullbetrag.",
    lossEligibility:
      "Lass verfallene, besondere oder unterjährige Verluste prüfen.",
    minimumTaxReview:
      "Belege die volle oder halbe Mindeststeuer oder die Befreiung.",
    advancesReview:
      "Gleiche Vorauszahlungen und Erstattungen mit den Zahlungsbelegen ab. Bestätige null, wenn keine Zahlungen vorliegen.",
    corporateFiling:
      "Lass im amtlichen Portal die Identität, alle Formularabschnitte und die Anlagen prüfen.",
    cashReview:
      "Belege die steuerpflichtige Person, die vollständigen gewerblichen Einkünfte und die Methode zur Ermittlung der Ausgaben.",
    noCashMethod:
      "Prüfe die Methode für das ganze Jahr und die Zahlungsaufzeichnungen des Unternehmens.",
    cashMethodMismatch:
      "Stimme die Aufzeichnungsmethode und das Land vor der Berechnung ab.",
    cashInsuranceOverlap:
      "Verwende für Pflichtbeiträge nur eine Quelle: die Aufzeichnungen oder separate Belege.",
    personalEmployment:
      "Erfasse den Arbeitslohn und die Bescheinigungen über den Steuerabzug nach § 5.",
    personalRentalRoyalties:
      "Prüfe Vermietungs- und Lizenzeinkünfte nach § 6 Abs. 3 und 4.",
    personalCapital: "Prüfe Kapitaleinkünfte nach § 7.",
    personalOther: "Prüfe sonstige steuerpflichtige Einkünfte nach § 8.",
    personalForeignSpecial:
      "Prüfe Auslandseinkünfte, Dividenden und besondere Bemessungsgrundlagen.",
    personalAllowances:
      "Prüfe Freibeträge, Gutschriften, Abzüge, Ermäßigungen und ausländische Steueranrechnungen.",
    personalFiling:
      "Ergänze im amtlichen Portal die Angaben zur Identität, alle persönlichen Abschnitte und die Pflichtanlagen.",
    previousReturn:
      "Verweise auf die letzte Erklärung für dieselbe steuerpflichtige Person oder Gesellschaft und dasselbe Steuerjahr.",
    correctiveFiling:
      "Prüfe die Abgabefrist und vergleiche die Berichtigung mit der letzten Erklärung.",
    supplementaryFiling:
      "Erfasse das Feststellungsdatum und gleiche die Änderungen mit der letzten Festsetzung ab.",
  },
};
