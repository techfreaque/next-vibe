import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    partnerKind: {
      company: "Firma",
      person: "Osoba",
    },
    partnerAddressType: {
      contact: "Kontaktná osoba",
      invoice: "Fakturačná adresa",
      delivery: "Dodacia adresa",
      other: "Iná adresa",
    },
  },
};
