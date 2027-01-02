import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  month: "Mese",
  year: "Anno",
  numberFormat: "Inserisci un numero nel formato {{example}}.",
  choosePercent: "Quale percentuale intendevi?",
  percentEntry: "Scrivi 19 per il 19%.",
  jsonSyntax: "Inserisci un JSON valido.",
  companyCurrency: "Valuta dell'azienda",
  ibanWrong:
    "Questo IBAN ha un errore di battitura. Copialo da un estratto conto o da una fattura, come {{example}}.",
  emailWrong: "Un indirizzo e-mail è fatto così: {{example}}.",
  phoneNoNumber: "Un numero di telefono contiene cifre, come {{example}}.",
  phoneOdd:
    "Controlla il numero. Un numero di telefono è fatto così: {{example}}.",
  postcodeOdd:
    "I CAP ({{country}}) sono fatti così: {{example}}. Controlla; puoi salvare comunque.",
  vatWrong: "Questa non è una partita IVA UE. È fatta così: {{example}}.",
  vatOdd:
    "Le partite IVA ({{country}}) sono fatte così: {{example}}. Controlla.",
  vatNoPrefix:
    "La partita IVA UE inizia con le lettere del paese, come {{example}}. Il codice fiscale è un'altra cosa.",
  taxIdName: "Codice fiscale (Tax ID)",
  taxIdHelp: "Come compare sui documenti, per esempio un EIN.",
  secondTaxIdHelp: "Un secondo codice fiscale, se esiste.",
  zipCode: "Codice postale (ZIP)",
  stateName: "Stato",
};
