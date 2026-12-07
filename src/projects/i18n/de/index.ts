import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Projekte",
  enums: {
    projectStatus: {
      active: "Aktiv",
      onHold: "Pausiert",
      done: "Abgeschlossen",
      cancelled: "Abgebrochen",
    },
    billingMode: {
      nonBillable: "Nicht abrechenbar",
      timeAndMaterials: "Nach Aufwand",
      fixedPrice: "Festpreis",
    },
    taskStatus: {
      todo: "Offen",
      inProgress: "In Arbeit",
      review: "In Prüfung",
      done: "Erledigt",
      cancelled: "Abgebrochen",
    },
  },
};
