import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    noCompany:
      "La cuenta de ingresos y la dimensión analítica requieren un documento de una empresa.",
    revenueAccount:
      "Elige una cuenta de ingresos activa e imputable de esta empresa.",
    dimension: "Elige un centro de coste o proyecto activo de esta empresa.",
    product: "Elige un producto de la lista de esta empresa.",
    noPrice: "«{{item}}» todavía no tiene precio. Escribe uno.",
    amount: "Revisa la cantidad y el precio de esta línea.",
  },
};
