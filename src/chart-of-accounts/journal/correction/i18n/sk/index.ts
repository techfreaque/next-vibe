import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  action: "Opraviť",
  reverseOnly: "Len stornovať",
  hintTitle: "Zlá suma alebo účet?",
  hint: "Opravte zápis: starý sa stornuje a správny sa zaúčtuje v jednom kroku.",
  corrected: "Opravený",
  corrects: "Nahrádza",
  correctedBy: "Nahradený zápisom",
  previousAmount: "Predtým {{amount}}",
  errors: {
    notFound: "Tento zápis neexistuje.",
    alreadyCorrected: "Tento zápis už opravil {{number}}. Opravte ten.",
    ownedElsewhere:
      "Tento zápis pochádza odinakiaľ, napríklad z faktúry, banky alebo úveru. Zmeňte ho tam.",
  },
};
