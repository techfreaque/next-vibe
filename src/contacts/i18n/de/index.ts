import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    partnerKind: {
      company: "Unternehmen",
      person: "Person",
    },
    partnerAddressType: {
      contact: "Ansprechpartner",
      invoice: "Rechnungsadresse",
      delivery: "Lieferadresse",
      other: "Weitere Adresse",
    },
  },
};
