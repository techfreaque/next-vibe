import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figures: {
    title: "Angka kontrak",
    monthlyOutgoingCosts: "Biaya pemasok bulanan",
    description:
      "Komitmen bulanan kepada pemasok dalam mata uang setiap kontrak. Kontrak aktif dan draf ditampilkan terpisah. Kontrak yang sudah berakhir tidak disertakan.",
    active: "Kontrak aktif",
    draft: "Draf kontrak",
    activeMissing: "Kontrak aktif tanpa nominal",
    draftMissing: "Draf tanpa nominal",
    range: "Periode",
  },
};
