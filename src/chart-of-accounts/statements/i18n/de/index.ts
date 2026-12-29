import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Jahresabschluss",
  description:
    "Erstelle Bilanz und Gewinn- und Verlustrechnung aus den festgeschriebenen Buchungen. Prüfe beide Geschäftsjahre vor dem Export.",
  company: "Unternehmen",
  year: "Beginn des Geschäftsjahres (Jahr)",
  classification: "Größenklasse nach Landesrecht",
  country: "Land",
  currency: "Funktionale Währung",
  current: "Berichtsjahr",
  previous: "Vorjahr",
  form: "Amtliches Formular",
  lines: "Abschlusspositionen",
  accounts: "Sachkonten",
  checks: "Abstimmungsdifferenzen (Berichtsjahr / Vorjahr)",
  blockers: "Offene Prüfpunkte",
  downloadWorksheet: "Nachweisdatei herunterladen",
  downloadXml: "Geprüfte XML-Datei herunterladen",
  reviewToken: "Prüfsumme der Arbeitsunterlage",
  preparedAt: "Arbeitsunterlage erstellt am",
  ready: "Arbeitsunterlage liegt vor",
  export: "XML-Export prüfen",
  exportDescription:
    "Hinterlege die Prüfbelege und lass die Abschlusszahlen gegen das amtliche XML-Schema prüfen.",
  review: "Referenz der Abschlussprüfung",
  notes: "Referenz des freigegebenen Anhangs",
  largeSchedules: "Referenz für Kapitalflussrechnung und Eigenkapitalspiegel",
  reviewed:
    "Ich habe beide Geschäftsjahre und die Angaben zur Einreichung geprüft.",
  nace: "SK NACE (z. B. 62.01.0)",
  street: "Straße des Firmensitzes",
  buildingNumber: "Hausnummer",
  registrationReference: "Handelsregister und Registernummer",
  preparedOn: "Aufstellungsdatum",
  approvedOn: "Feststellungsdatum (falls festgestellt)",
  prepare: "Arbeitsunterlage erstellen",
  validate: "XML prüfen und erstellen",
  validated: "XML entspricht dem amtlichen Schema",
  attachNotes:
    "Reiche den freigegebenen Anhang separat ein. Lege die Nachweisdatei zusammen mit der XML-Datei ab.",
  filing: "Entwurf im Einreichungsregister öffnen",
  checklist:
    "Prüfe Größenklasse, Abschlussgrundlage, Prüfungspflichten und Angaben, Eröffnungs- und Vorjahreswerte, Kontenaufgliederung, Saldierungsverbote, Stichtagskurse und sämtliche Steuer- und Bewertungsbuchungen. Bestätige beim regulären Formular, dass die zugeordneten Erlöse den gesamten gesetzlichen Nettoumsatz ergeben. Gib die Referenzen der freigegebenen Arbeitspapiere und des Anhangs an.",
  sources: "Amtliche Quellen",
  effectiveFrom: "Formular gültig ab",
  mappedDates: "Geprüfter Buchungszeitraum",
  rules: "Rechnungslegungsvorschriften",
  measure: "Verordnung des Finanzministeriums",
  act: "Rechnungslegungsgesetz",
  instructions: "Amtliche Ausfüllhinweise",
  schema: "Amtliches XSD und SHA-256",
  copied: "Kopiert",
  copyFailed: "Kopieren fehlgeschlagen",
  copyWorksheet: "Arbeitsunterlage kopieren",
  copyXml: "XML kopieren",
  unavailable: "Nicht verfügbar",
  balance: "Bilanz",
  income: "Gewinn- und Verlustrechnung",
  trace: "Quellkonten",
  turnover: "Nettoumsatz",
  size: {
    micro: "Kleinstunternehmen",
    small: "Kleines Unternehmen (reguläres Formular)",
    large: "Großes Unternehmen (reguläres Formular)",
  },
  check: {
    trial: "Differenz zwischen Soll und Haben",
    balance: "Aktiva abzüglich Fremdkapital, Eigenkapital und Jahresergebnis",
    result: "Bilanzergebnis abzüglich GuV-Ergebnis",
  },
  errors: {
    forbidden:
      "Zugriff haben aktive Buchhalter, Administratoren und Inhaber des Unternehmens.",
    invalid: "Prüfe Unternehmen, Geschäftsjahr und Einreichungsangaben.",
    missing: "Das Unternehmen oder der Berichtsbereich ist nicht verfügbar.",
    conflict: "Für diese Angaben konnte kein Abschluss erstellt werden.",
    server: "Der Abschluss konnte nicht erstellt werden. Versuch es erneut.",
    changed:
      "Erstelle die Arbeitsunterlage erneut und prüfe die aktuellen Zahlen.",
  },
  blocker: {
    entity:
      "Das Abschlussformular gilt für die unterstützten Gesellschaften. Nutze für Einzelunternehmen die Arbeitsunterlage aus dem Hauptbuch.",
    country:
      "Für dieses Land liegt kein geprüftes Abschlussschema vor. Verwende die Arbeitsunterlage aus dem Hauptbuch.",
    fiscal:
      "Bestätige den Geschäftsjahresbeginn und wähle ein abgelaufenes Geschäftsjahr.",
    classification:
      "Bestimme die Größenklasse nach den geltenden Rechnungslegungsvorschriften.",
    effective:
      "Formular oder Kontenzuordnung sind für diese Daten noch nicht geprüft.",
    comparative:
      "Im unmittelbar vorangehenden Geschäftsjahr fehlen Perioden oder überschneiden sich.",
    periods: "Im Berichtsjahr fehlen Buchungsperioden oder überschneiden sich.",
    open: "Schließe diese Buchungsperiode vor dem XML-Export ab.",
    draft: "Buche oder kläre diesen Buchungsentwurf vor dem Export.",
    empty:
      "Für dieses Geschäftsjahr fehlen gebuchte Journalposten als Nachweis.",
    limit:
      "Die Beleggrenze ist erreicht. Eine vollständige Abstimmung ist nicht möglich.",
    currency:
      "Prüfe die funktionale Währung. Der slowakische XML-Export setzt EUR voraus.",
    valuation:
      "Für diese Buchungszeile fehlt ein verwendbarer Betrag in funktionaler Währung. Prüfe Kurs und Bewertung.",
    journal:
      "Prüfe Journal, Unternehmens- und Periodenzuordnung sowie Soll und Haben.",
    mapping: "Für dieses Konto fehlt eine geprüfte Abschlusszuordnung.",
    maturity:
      "Belege für dieses Konto Restlaufzeit, Gegenpartei sowie Soll- und Habenposten.",
    correction:
      "Lege für dieses Konto den Bruttowert, die Abschreibungen, Wertberichtigungen oder die Bewertungsrechnung vor.",
    allocation:
      "Stimme Eröffnung, Abschluss oder Vorjahresergebnisverwendung für dieses Konto ab.",
    sign: "Das Konto weist einen Saldo auf der Gegenseite auf. Prüfe Umgliederung und Saldierung.",
    trial: "Die gebuchten Soll- und Habenbeträge weichen ab.",
    balance:
      "Aktiva und Finanzierung einschließlich Jahresergebnis weichen ab.",
    result: "Bilanzergebnis und GuV stimmen mit den Buchungen nicht überein.",
    rounding:
      "Die Summen in vollen Euro stimmen nicht. Prüfe die Rundung für das Formular ohne Umbuchungen.",
    review:
      "Gib die Referenz der Abschlussprüfung an und bestätige die Prüfung.",
    notes: "Gib die Referenz des separat erstellten Anhangs an.",
    largeSchedules:
      "Gib die Referenz der Kapitalflussrechnung und des Eigenkapitalspiegels für große Unternehmen im Anhang an.",
    identity:
      "Prüfe Firmierung, DIČ, IČO, Sitz, SK NACE, Register und Abschlussdaten.",
    validator:
      "Die amtliche XSD-Prüfung konnte nicht abgeschlossen werden. Es wurde keine XML-Datei erstellt.",
    changed:
      "Unternehmen, Umfang oder Buchungen haben sich nach der Prüfung geändert. Erstelle die Arbeitsunterlage erneut.",
  },
  secEvidence: "Freigabe durch die Buchhaltung",
  secCompany: "Firmendaten für die Einreichung",
  secDates: "Daten",
};
