import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    partnerKind: {
      company: "Azienda",
      person: "Persona",
    },
    partnerAddressType: {
      contact: "Referente",
      invoice: "Indirizzo di fatturazione",
      delivery: "Indirizzo di consegna",
      other: "Altro indirizzo",
    },
  },
};
