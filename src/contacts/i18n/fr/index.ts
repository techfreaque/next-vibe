import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    partnerKind: {
      company: "Société",
      person: "Personne",
    },
    partnerAddressType: {
      contact: "Contact",
      invoice: "Adresse de facturation",
      delivery: "Adresse de livraison",
      other: "Autre adresse",
    },
  },
};
