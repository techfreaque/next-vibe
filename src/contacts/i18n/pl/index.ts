import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    partnerKind: {
      company: "Firma",
      person: "Osoba",
    },
    partnerAddressType: {
      contact: "Osoba kontaktowa",
      invoice: "Adres do faktury",
      delivery: "Adres dostawy",
      other: "Inny adres",
    },
  },
};
