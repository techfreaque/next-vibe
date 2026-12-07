import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Notas de crédito de proveedores",
  enums: {
    status: {
      draft: "Borrador",
      posted: "Contabilizada",
      voided: "Anulada",
    },
    allocationKind: {
      bill: "Aplicada a factura",
      refund: "Reembolso",
    },
  },
};
