import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  month: "Mesiac",
  year: "Rok",
  numberFormat: "Zadaj číslo v tomto formáte: {{example}}.",
  choosePercent: "Ktoré percento ste mali na mysli?",
  percentEntry: "Pre 19 % zadajte 19.",
  jsonSyntax: "Zadaj platný JSON.",
  companyCurrency: "Mena firmy",
  ibanWrong:
    "V tomto IBAN-e je preklep. Opíšte ho z výpisu alebo faktúry, napríklad {{example}}.",
  emailWrong: "E-mailová adresa vyzerá takto: {{example}}.",
  phoneNoNumber: "Telefónne číslo obsahuje číslice, napríklad {{example}}.",
  phoneOdd: "Skontrolujte číslo. Telefónne číslo vyzerá takto: {{example}}.",
  postcodeOdd:
    "PSČ ({{country}}) vyzerá takto: {{example}}. Skontrolujte ho, uložiť sa dá aj tak.",
  vatWrong: "Toto nie je IČ DPH. Vyzerá takto: {{example}}.",
  vatOdd: "IČ DPH ({{country}}) vyzerá takto: {{example}}. Skontrolujte ho.",
  vatNoPrefix:
    "IČ DPH sa začína písmenami krajiny, napríklad {{example}}. DIČ je niečo iné.",
  taxIdName: "Daňové číslo (Tax ID)",
  taxIdHelp: "Tak, ako je uvedené v dokladoch, napríklad EIN.",
  secondTaxIdHelp: "Druhé daňové číslo, ak existuje.",
  zipCode: "PSČ (ZIP)",
  stateName: "Štát",
};
