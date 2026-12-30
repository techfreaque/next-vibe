import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figures: {
    title: "Datos de contratos",
    monthlyOutgoingCosts: "Costes mensuales de proveedores",
    description:
      "Compromisos mensuales con proveedores en la moneda de cada contrato. Los contratos activos y los borradores se muestran por separado. Se omiten los contratos finalizados.",
    active: "Contratos activos",
    draft: "Borradores de contratos",
    activeMissing: "Activos sin importe",
    draftMissing: "Borradores sin importe",
    range: "Periodo",
  },
};
