import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Buchhaltungsimport",
  description:
    "Prüfe Eingangsrechnungen aus einem POHODA-XML-Export der Version 2.0 und lege Rechnungsentwürfe an.",
  company: "Unternehmen",
  currency: "Buchungswährung der Quelle",
  currencyHelp:
    "Gib die Währung der Inlandsbeträge im Export ein, etwa EUR oder CZK.",
  file: "POHODA-XML-Datei",
  base64: "Base64-codierte XML-Datei",
  preview: "Importvorschau öffnen",
  review: "Importprüfung",
  reviewHelp:
    "Die Summen enthalten nur Belege, deren Positionen die Belegsumme ergeben. Prüfe jeden Beleg, bevor du den Entwurf anlegst.",
  sourceUnit: "Registernummer des Quellunternehmens",
  pack: "Exportpaket-ID",
  sourceCount: "Belege in der Quelle",
  reconciledCount: "Abgeglichene Belege",
  readyCount: "Bereit zum Import",
  appliedCount: "Angelegte Entwürfe",
  bookNumber: "POHODA-Belegnummer",
  date: "Rechnungsdatum",
  dueDate: "Fällig am",
  vendor: "Zugeordneter Lieferant",
  kind: "Belegart",
  receivedInvoice: "Eingangsrechnung",
  sourceId: "Quellbeleg-ID",
  net: "Netto",
  tax: "Steuer",
  gross: "Gesamt",
  apply: "Rechnungsentwurf anlegen",
  applyHelp:
    "Lege für diese Rechnung einen Entwurf im ausgewählten Unternehmen an. Du buchst und bezahlst die Rechnung separat.",
  confirm: "Entwurf bestätigen",
  cancel: "Abbrechen",
  applied: "Entwurf angelegt",
  appliedHelp:
    "Der Entwurf ist mit dem Quellbeleg und den abgeglichenen Summen verknüpft.",
  openBill: "Rechnung öffnen",
  token: "Prüftoken",
  buyer: "Käufer",
  supplierTaxId: "Steuerkennungen des Lieferanten",
  taxDate: "Steuerdatum",
  accountingDate: "Buchungsdatum",
  lineItems: "Rechnungspositionen",
  issues: {
    fields:
      "Pflichtangaben zur Rechnung oder zu den beteiligten Unternehmen fehlen oder widersprechen sich.",
    kind: "Diese Belegart ist vom Import für Eingangsrechnungen nicht erfasst.",
    date: "Prüfe Rechnungs-, Steuer-, Buchungs- und Fälligkeitsdatum.",
    amount: "Positionsbeträge, Steuer oder Belegsumme stimmen nicht überein.",
    mapping:
      "Für ein Feld, einen Verweis oder die Steuer fehlt eine unterstützte Zuordnung.",
    duplicate:
      "Im Export gibt es einen weiteren Beleg mit derselben Rechnungskennung.",
    vendor:
      "Die Steuerkennungen müssen genau einem aktiven Lieferanten dieses Unternehmens entsprechen.",
    currency:
      "Der Entwurf erfordert eine unterstützte Währung, die der Unternehmenswährung entspricht.",
    conflict:
      "Ein vorhandener Entwurf oder Import steht im Konflikt mit dieser Rechnung.",
  },
  errors: {
    format:
      "Wähle einen unterstützten POHODA-2.0-Rechnungsexport in UTF-8 oder Windows-1250.",
    company:
      "Die Registernummer im Export muss zum ausgewählten Unternehmen gehören.",
    file: "Wähle eine XML-Datei bis 512 KiB.",
    review:
      "Öffne die Vorschau erneut und bestätige den Entwurf für diese Prüfung.",
    conflict:
      "Diese Rechnung steht im Konflikt mit einem vorhandenen Beleg oder Import.",
    forbidden: "Du brauchst Buchhaltungsrechte für dieses Unternehmen.",
    server: "Der Buchhaltungsimport konnte nicht abgeschlossen werden.",
  },
  band: {
    none: "Ohne Umsatzsteuer",
    low: "Ermäßigter Steuersatz",
    high: "Regelsteuersatz",
    third: "Dritter Steuersatz",
  },
};
