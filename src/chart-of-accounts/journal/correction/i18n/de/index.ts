import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  action: "Korrigieren",
  reverseOnly: "Nur stornieren",
  hintTitle: "Betrag oder Konto falsch?",
  hint: "Korrigiere die Buchung: Die alte wird storniert und die richtige in einem Schritt gebucht.",
  corrected: "Korrigiert",
  corrects: "Ersetzt",
  correctedBy: "Ersetzt durch",
  previousAmount: "Vorher {{amount}}",
  errors: {
    notFound: "Diese Buchung gibt es nicht.",
    alreadyCorrected:
      "Diese Buchung wurde schon durch {{number}} ersetzt. Korrigiere stattdessen diese.",
    ownedElsewhere:
      "Diese Buchung stammt aus einem anderen Bereich, etwa Rechnung, Bank oder Kredit. Ändere sie dort.",
  },
};
