import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Projets",
  enums: {
    projectStatus: {
      active: "En cours",
      onHold: "En pause",
      done: "Terminé",
      cancelled: "Annulé",
    },
    billingMode: {
      nonBillable: "Non facturable",
      timeAndMaterials: "En régie",
      fixedPrice: "Au forfait",
    },
    taskStatus: {
      todo: "À faire",
      inProgress: "En cours",
      review: "À valider",
      done: "Terminée",
      cancelled: "Annulée",
    },
  },
};
