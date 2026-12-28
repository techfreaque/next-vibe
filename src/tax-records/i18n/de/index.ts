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
      "Wählen Sie das Unternehmen aus, dessen Aufzeichnungen Sie sehen möchten.",
    empty: "Für diesen Zeitraum gibt es noch keine Einträge",
    emptyHint:
      "Erfassen Sie jede Einnahme und Ausgabe mit Datum und Belegnummer.",
    noMethod: "Legen Sie die Aufzeichnungsmethode für dieses Jahr fest.",
    summary: "Zahlungssummen je Währung",
    income: "Alle eingegangenen Zahlungen",
    taxableIncome: "Eingegangene steuerpflichtige Einnahmen",
    flatRateConditional:
      "Das slowakische Länderprofil deckt für 2026 die Betriebsausgabenpauschale für berechtigte natürliche Personen ab.",
    flatRateUnverified:
      "Für Land und Jahr dieses Unternehmens liegen keine geprüften Pauschalregeln vor. Tatsächliche Ausgaben können Sie manuell erfassen.",
    estimate: "Jahresschätzung der pauschalen Ausgaben",
    estimateScope:
      "Die Schätzung beruht auf den hier erfassten Zahlungen und Ihrer Bestätigung. Nutzen Sie für die Steuererklärung die vollständigen Unterlagen.",
    estimateBlocked:
      "Die Schätzung ist nicht verfügbar. Prüfen Sie das Länderprofil und ob berücksichtigungsfähige Zahlungen in Euro umgerechnet werden müssen.",
    annualOnly: "Leeren Sie das Monatsfeld, um die Jahresschätzung zu sehen.",
    allowance: "Betriebsausgabenpauschale",
    deduction: "Voraussichtlicher Gesamtbetrag der abzugsfähigen Ausgaben",
  },
  method: {
    title: "Aufzeichnungsmethode festlegen",
    description:
      "Legen Sie die Methode einmal pro Kalenderjahr fest und erfassen Sie hier Ihre Zahlungen.",
    confirmEligibility:
      "Ich bestätige die Voraussetzungen für das gesamte ausgewählte Jahr",
    eligibilityDetails:
      "Bestätigen Sie, dass Sie als natürliche Person im regulären Kalendersteuerjahr Einkünfte nach § 6 Abs. 1 oder 2 erzielen, höchstens einen Teil des Jahres umsatzsteuerpflichtig waren und für diese Einkünfte die Betriebsausgabenpauschale nutzen.",
    eligibilityReference: "Nachweis zu den Voraussetzungen",
    saved: "Aufzeichnungsmethode gespeichert",
  },
  entry: {
    title: "Zahlung erfassen",
    description:
      "Verwenden Sie den Tag des Zahlungseingangs oder der Zahlung und geben Sie den zugehörigen Beleg an.",
    eligibleIncomeHelp:
      "Hier gehören nur steuerpflichtige Einnahmen nach § 6 Abs. 1 oder 2 hinein.",
    contributionHelp:
      "Erfassen Sie hier belegte Pflichtbeiträge zur Sozial- oder Krankenversicherung für berücksichtigungsfähige Einkünfte, sofern sie in keinem früheren Zeitraum abgezogen wurden.",
    saved: "Zahlung gespeichert",
  },
  errors: {
    invalid: "Prüfen Sie Datum, Betrag und Belegreferenz.",
    forbidden:
      "Für diese Aktion benötigen Sie eine aktive Unternehmensmitgliedschaft mit entsprechender Berechtigung.",
    methodRequired:
      "Ein Unternehmensadministrator muss die Aufzeichnungsmethode für das Zahlungsjahr festlegen.",
    methodConflict:
      "Für dieses Jahr wurde bereits eine andere Methode oder Belegreferenz gespeichert.",
    server: "Die Steueraufzeichnungen konnten nicht verarbeitet werden.",
    unsaved: "Speichern oder verwerfen Sie Ihre Änderungen vor dem Verlassen.",
    profile:
      "Die Pauschalmethode ist für Land und Jahr dieses Unternehmens nicht verfügbar.",
    eligibility:
      "Bestätigen Sie die Voraussetzungen und geben Sie den Nachweis an.",
    classification:
      "Diese Zuordnung ist für die gewählte Methode nicht verfügbar.",
    centPrecision:
      "Berücksichtigungsfähige Einnahmen und Beiträge in EUR dürfen höchstens zwei Nachkommastellen haben.",
  },
};
