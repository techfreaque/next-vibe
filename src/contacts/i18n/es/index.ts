import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    partnerKind: {
      company: "Empresa",
      person: "Persona",
    },
    partnerAddressType: {
      contact: "Contacto",
      invoice: "Dirección de facturación",
      delivery: "Dirección de entrega",
      other: "Otra dirección",
    },
  },
};
