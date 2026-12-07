import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Projekty",
  enums: {
    projectStatus: {
      active: "Aktívny",
      onHold: "Pozastavený",
      done: "Ukončený",
      cancelled: "Zrušený",
    },
    billingMode: {
      nonBillable: "Nefakturuje sa",
      timeAndMaterials: "Podľa odpracovaných hodín",
      fixedPrice: "Pevná cena",
    },
    taskStatus: {
      todo: "Na spracovanie",
      inProgress: "Rozpracované",
      review: "Na kontrolu",
      done: "Hotové",
      cancelled: "Zrušené",
    },
  },
};
