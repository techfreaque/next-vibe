import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    partnerKind: {
      company: "Perusahaan",
      person: "Perorangan",
    },
    partnerAddressType: {
      contact: "Kontak",
      invoice: "Alamat penagihan",
      delivery: "Alamat pengiriman",
      other: "Alamat lain",
    },
  },
};
