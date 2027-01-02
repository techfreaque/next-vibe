import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  month: "Mois",
  year: "Année",
  numberFormat: "Saisissez un nombre au format {{example}}.",
  choosePercent: "Quel pourcentage vouliez-vous saisir ?",
  percentEntry: "Saisissez 19 pour 19 %.",
  jsonSyntax: "Saisissez du JSON valide.",
  companyCurrency: "Devise de l'entreprise",
  ibanWrong:
    "Cet IBAN contient une faute de frappe. Recopiez-le d'un relevé ou d'une facture, par exemple {{example}}.",
  emailWrong: "Une adresse e-mail ressemble à {{example}}.",
  phoneNoNumber:
    "Un numéro de téléphone contient des chiffres, par exemple {{example}}.",
  phoneOdd:
    "Vérifiez ce numéro. Un numéro de téléphone ressemble à {{example}}.",
  postcodeOdd:
    "Les codes postaux ({{country}}) ressemblent à {{example}}. Vérifiez ; vous pouvez quand même enregistrer.",
  vatWrong: "Ce n'est pas un numéro de TVA. Il ressemble à {{example}}.",
  vatOdd:
    "Les numéros de TVA ({{country}}) ressemblent à {{example}}. Vérifiez-le.",
  vatNoPrefix:
    "Un numéro de TVA commence par les lettres du pays, par exemple {{example}}. Le numéro fiscal est autre chose.",
  taxIdName: "Numéro fiscal (Tax ID)",
  taxIdHelp: "Tel qu’il figure sur les documents, par exemple un EIN.",
  secondTaxIdHelp: "Un deuxième numéro fiscal, s’il y en a un.",
  zipCode: "Code postal (ZIP)",
  stateName: "État",
};
