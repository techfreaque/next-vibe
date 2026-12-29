import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  action: "Corrigir",
  reverseOnly: "Só estornar",
  hintTitle: "Valor ou conta errada?",
  hint: "Corrija o lançamento: o antigo é estornado e o certo entra na mesma etapa.",
  corrected: "Corrigido",
  corrects: "Substitui",
  correctedBy: "Substituído por",
  previousAmount: "Antes {{amount}}",
  errors: {
    notFound: "Este lançamento não existe.",
    alreadyCorrected:
      "Este lançamento já foi corrigido por {{number}}. Corrija aquele.",
    ownedElsewhere:
      "Este lançamento veio de outro lugar, como uma fatura, o banco ou um empréstimo. Altere por lá.",
  },
};
