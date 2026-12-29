import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  action: "Popraw",
  reverseOnly: "Tylko wystornuj",
  hintTitle: "Zła kwota lub konto?",
  hint: "Popraw zapis: stary zostanie wystornowany, a właściwy zaksięgowany w jednym kroku.",
  corrected: "Po korekcie",
  corrects: "Zastępuje",
  correctedBy: "Zastąpiony przez",
  previousAmount: "Przed zmianą {{amount}}",
  errors: {
    notFound: "Nie ma takiego zapisu.",
    alreadyCorrected:
      "Ten zapis poprawiono już zapisem {{number}}. Popraw tamten.",
    ownedElsewhere:
      "Ten zapis pochodzi z innego miejsca, na przykład z faktury, banku lub kredytu. Zmień go tam.",
  },
};
