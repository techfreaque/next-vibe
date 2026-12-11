import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Planifié",
      overdue: "En retard",
      held: "Suspendu",
      inBatch: "Dans un lot de paiement",
    },
    dateSource: {
      dueDate: "Échéance",
      discount: "Fin de l'escompte",
      manual: "Fixé à la main",
      billDate: "Date de facture",
    },
  },
};
