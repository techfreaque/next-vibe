import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Progetti",
  enums: {
    projectStatus: {
      active: "Attivo",
      onHold: "In pausa",
      done: "Concluso",
      cancelled: "Annullato",
    },
    billingMode: {
      nonBillable: "Non fatturabile",
      timeAndMaterials: "A consuntivo",
      fixedPrice: "A corpo",
    },
    taskStatus: {
      todo: "Da fare",
      inProgress: "In corso",
      review: "In revisione",
      done: "Fatto",
      cancelled: "Annullato",
    },
  },
};
