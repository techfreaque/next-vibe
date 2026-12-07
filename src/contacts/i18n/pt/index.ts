import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    partnerKind: {
      company: "Empresa",
      person: "Pessoa",
    },
    partnerAddressType: {
      contact: "Contato",
      invoice: "Endereço de cobrança",
      delivery: "Endereço de entrega",
      other: "Outro endereço",
    },
  },
};
