import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  back: "Zurück",
  save: "Speichern",
  fields: {
    company: "Unternehmen",
    year: "Kalenderjahr",
    month: "Monat",
    monthHelp: "Für das gesamte Kalenderjahr leer lassen.",
    page: "Seite",
    id: "Beleg-ID",
    cashDate: "Zahlungstag",
    classification: "Zuordnung",
    amount: "Betrag",
    amountHelp:
      "Einen positiven Betrag mit bis zu vier Nachkommastellen eingeben. Als Dezimaltrennzeichen einen Punkt verwenden.",
    currency: "Währungscode",
    reference: "Belegreferenz",
    referenceHelp:
      "Quittung, Bankzahlung oder Dokument referenzieren. Jede Zahlung und jede Teilbuchung braucht eine eigene Referenz.",
    from: "Von",
    until: "Bis ausschließlich",
    method: "Methode der Steueraufzeichnungen",
    wholeYear: "Ganzes Jahr",
  },
  methods: {
    actual: "Tatsächliche Betriebsausgaben",
    flatRate: "Pauschale Betriebsausgaben",
  },
  classes: {
    taxableIncome: "Steuerpflichtige Einnahme",
    otherIncome: "Sonstige Einnahme",
    deductible: "Abzugsfähige Ausgabe",
    nonDeductible: "Nicht abzugsfähige Ausgabe",
    paidContribution: "Berücksichtigungsfähige gezahlte Beiträge",
  },
  list: {
    title: "Steueraufzeichnungen",
    description:
      "Zahlungseingänge und Ausgaben erfassen. Summen nach Monat oder Kalenderjahr prüfen.",
    ledger:
      "Die Auswahl gilt für manuell erfasste Zahlungen. Rechnungen, Bank und Kasse verwenden weiterhin das bestehende Buchungsjournal.",
    total: "Gefundene Einträge",
    legalSources: "Amtliche Rechtsgrundlage",
    sourceLink: "Slowakisches Einkommensteuergesetz, Fassung {{version}}",
    transactions: "Zahlungsvorgänge",
    recordCount: "Gefundene Einträge: {{count}}",
    chooseCompany:
      "Wähle das Unternehmen, dessen Aufzeichnungen du sehen möchtest.",
    empty: "Für diesen Zeitraum gibt es noch keine Einträge",
    emptyHint: "Erfasse jede Einnahme und Ausgabe mit Datum und Belegnummer.",
    noMethod: "Lege fest, wie du die Zahlungen für dieses Jahr erfasst.",
    summary: "Zahlungssummen je Währung",
    income: "Alle eingegangenen Zahlungen",
    taxableIncome: "Eingegangene steuerpflichtige Einnahmen",
    flatRateConditional:
      "Das slowakische Länderprofil deckt für 2026 die Betriebsausgabenpauschale für berechtigte natürliche Personen ab.",
    flatRateUnverified:
      "Für das Land und Jahr dieses Unternehmens sind keine Pauschalregeln geprüft. Du kannst die tatsächlichen Ausgaben von Hand erfassen.",
    estimate: "Jahresschätzung der pauschalen Ausgaben",
    estimateScope:
      "Die Schätzung beruht auf den erfassten Zahlungen und deiner Bestätigung. Verwende für die Steuererklärung die vollständigen Unterlagen.",
    estimateBlocked:
      "Die Schätzung ist nicht verfügbar. Prüfe das Länderprofil und kläre, ob du anrechenbare Zahlungen in Euro umrechnen musst.",
    annualOnly: "Lass das Monatsfeld leer, um die Jahresschätzung zu sehen.",
    allowance: "Betriebsausgabenpauschale",
    deduction: "Voraussichtlicher Gesamtbetrag der abzugsfähigen Ausgaben",
  },
  method: {
    title: "Aufzeichnungsmethode festlegen",
    description:
      "Lege die Methode einmal pro Kalenderjahr fest und erfasse hier deine Zahlungen.",
    confirmEligibility:
      "Ich bestätige die Voraussetzungen für das gesamte ausgewählte Jahr",
    eligibilityDetails:
      "Bestätige, dass du als natürliche Person im regulären Kalendersteuerjahr Einkünfte nach § 6 Abs. 1 oder 2 erzielst, höchstens einen Teil des Jahres umsatzsteuerpflichtig warst und für diese Einkünfte die Betriebsausgabenpauschale nutzt.",
    eligibilityReference: "Nachweis zu den Voraussetzungen",
    saved: "Aufzeichnungsmethode gespeichert",
  },
  entry: {
    title: "Zahlung erfassen",
    description:
      "Trag das Datum ein, an dem das Geld eingegangen ist oder du es gezahlt hast, und gib den Beleg an.",
    eligibleIncomeHelp:
      "Hier gehören nur steuerpflichtige Einnahmen nach § 6 Abs. 1 oder 2 hinein.",
    contributionHelp:
      "Erfasse hier belegte Pflichtbeiträge zur Sozial- oder Krankenversicherung für berücksichtigungsfähige Einkünfte, sofern du sie in keinem früheren Zeitraum abgezogen hast.",
    saved: "Zahlung gespeichert",
  },
  errors: {
    invalid: "Prüfe Datum, Betrag und Belegreferenz.",
    forbidden:
      "Dafür musst du aktives Mitglied des Unternehmens sein und die nötige Berechtigung haben.",
    methodRequired:
      "Ein Unternehmensadministrator muss die Aufzeichnungsmethode für das Zahlungsjahr festlegen.",
    methodConflict:
      "Für dieses Jahr wurde bereits eine andere Methode oder Belegreferenz gespeichert.",
    server: "Die Steueraufzeichnungen konnten nicht verarbeitet werden.",
    unsaved:
      "Speichere oder verwirf deine Änderungen, bevor du die Seite verlässt.",
    profile:
      "Die Pauschalmethode ist für Land und Jahr dieses Unternehmens nicht verfügbar.",
    eligibility:
      "Bestätige, dass du die Voraussetzungen erfüllst, und gib den Nachweis an.",
    classification:
      "Diese Zuordnung ist für die gewählte Methode nicht verfügbar.",
    centPrecision:
      "Berücksichtigungsfähige Einnahmen und Beiträge in EUR dürfen höchstens zwei Nachkommastellen haben.",
  },
};
