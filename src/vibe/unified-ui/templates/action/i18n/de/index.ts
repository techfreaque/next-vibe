import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  review: "Prüfen",
  edit: "Bearbeiten",
  checking: "Voraussetzungen werden geprüft…",
  confirming: "Wird bestätigt…",
  checkStatus: "Status prüfen",
  uncertain:
    "Das Ergebnis der Bestätigung ist offen. Prüfe den Status, bevor du es erneut versuchst.",
  unavailable: "Die Aktion konnte nicht geprüft werden. Versuche es erneut.",
  invalidSelection: "Die Auswahl hat sich geändert. Prüfe sie noch einmal.",
  latestResult: "Letztes Ergebnis",
  previousResult: "Vorheriges Ergebnis",
  resultReady: "Das Ergebnis ist da",
  result: "Ergebnis",
  resultWithTitle: "{{title}} abgeschlossen",
  reference: "Referenz",
  entered: "Eingegeben",
  fromRecord: "Aus dem Datensatz",
  grantReview: "Gutschrift prüfen",
  grantConfirm: "{{amount}} Credits an {{target}} vergeben",
  grantDone: "{{target}} hat {{amount}} Credits erhalten.",
  grantRange: "Gib eine ganze Zahl von 1 bis 10.000 ein.",
  grantIneligible: "Für dieses Konto ist keine Gutschrift möglich.",
  grantNeedReason: "Wähle einen Grund, um die Gutschrift zu prüfen.",
  grantNeedAmountAndReason:
    "Gib eine ganze Zahl zwischen 1 und 10.000 ein und wähle einen Grund.",
  grantPreview: "Vorschau: +{{amount}} Credits für {{target}}",
  grantBalanceTransition: "Guthaben: {{before}} → {{after}} Credits",
  grantNoExpiry: "Bonus-Credits verfallen nicht.",
  keyCreateReview: "Neuen API-Schlüssel prüfen",
  keyCreateCapped:
    "{{name}} mit einem Monatslimit von {{amount}} Credits erstellen",
  keyCreateUncapped: "{{name}} ohne Monatslimit erstellen",
  keyCreated: "Der API-Schlüssel {{name}} wurde erstellt.",
  keyNameInvalid: "Gib einen Namen mit 1 bis 100 Zeichen ein.",
  keyCapInvalid:
    "Gib eine ganze Zahl von 1 bis 100.000 ein oder lass das Limit frei.",
  keyIneligible:
    "Für einen API-Schlüssel benötigt dieses Konto kostenpflichtigen Zugang.",
  keyActiveLimit: "Widerrufe zuerst einen aktiven Schlüssel.",
  keyRevokeReview: "Widerruf prüfen",
  keyRevokeConfirm: "{{name}} widerrufen",
  keyRevoked: "Der API-Schlüssel {{name}} wurde widerrufen.",
  keyUnavailable: "Dieser Schlüssel kann nicht mehr widerrufen werden.",
  keyTarget: "{{name}} ({{prefix}})",
  newGrant: "Weitere Gutschrift",
  keySecretUnavailable:
    "Der Schlüssel wurde bereits erstellt. Sein geheimer Wert kann nur einmal angezeigt werden.",
};
