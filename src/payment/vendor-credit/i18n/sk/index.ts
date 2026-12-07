import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Dobropisy od dodávateľov",
  enums: {
    status: {
      draft: "Koncept",
      posted: "Zaúčtovaný",
      voided: "Stornovaný",
    },
    allocationKind: {
      bill: "Započítaný s faktúrou",
      refund: "Vrátenie peňazí",
    },
  },
};
