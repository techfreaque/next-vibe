import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Projekty",
  enums: {
    projectStatus: {
      active: "Aktywny",
      onHold: "Wstrzymany",
      done: "Zakończony",
      cancelled: "Anulowany",
    },
    billingMode: {
      nonBillable: "Bez fakturowania",
      timeAndMaterials: "Za godziny pracy",
      fixedPrice: "Cena ryczałtowa",
    },
    taskStatus: {
      todo: "Do zrobienia",
      inProgress: "W toku",
      review: "Do sprawdzenia",
      done: "Gotowe",
      cancelled: "Anulowane",
    },
  },
};
