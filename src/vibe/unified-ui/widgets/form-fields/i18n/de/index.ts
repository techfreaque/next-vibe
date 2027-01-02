import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  month: "Monat",
  year: "Jahr",
  numberFormat: "Gib eine Zahl in diesem Format ein: {{example}}.",
  choosePercent: "Welchen Prozentsatz meinst du?",
  percentEntry: "Gib für 19 % die Zahl 19 ein.",
  jsonSyntax: "Gib gültiges JSON ein.",
  companyCurrency: "Unternehmenswährung",
  ibanWrong:
    "In dieser IBAN steckt ein Tippfehler. Übernimm sie vom Kontoauszug oder von der Rechnung, zum Beispiel {{example}}.",
  emailWrong: "Eine E-Mail-Adresse sieht so aus: {{example}}.",
  phoneNoNumber:
    "Eine Telefonnummer besteht aus Ziffern, zum Beispiel {{example}}.",
  phoneOdd: "Prüf die Nummer. Eine Telefonnummer sieht so aus: {{example}}.",
  postcodeOdd:
    "Postleitzahlen in {{country}} sehen so aus: {{example}}. Prüf sie, speichern geht trotzdem.",
  vatWrong: "Das ist keine USt-IdNr. Sie sieht so aus: {{example}}.",
  vatOdd:
    "USt-IdNrn. aus {{country}} sehen so aus: {{example}}. Prüf die Nummer.",
  vatNoPrefix:
    "Eine USt-IdNr. beginnt mit dem Länderkürzel, zum Beispiel {{example}}. Die Steuernummer ist etwas anderes.",
  taxIdName: "Steuernummer (Tax ID)",
  taxIdHelp: "So, wie sie auf den Unterlagen steht, zum Beispiel eine EIN.",
  secondTaxIdHelp: "Eine zweite Steuernummer, falls es eine gibt.",
  zipCode: "ZIP-Code",
  stateName: "Bundesstaat",
};
