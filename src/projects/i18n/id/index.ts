import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Proyek",
  enums: {
    projectStatus: {
      active: "Aktif",
      onHold: "Ditunda",
      done: "Selesai",
      cancelled: "Dibatalkan",
    },
    billingMode: {
      nonBillable: "Tidak ditagih",
      timeAndMaterials: "Ditagih per jam",
      fixedPrice: "Harga tetap",
    },
    taskStatus: {
      todo: "Akan dikerjakan",
      inProgress: "Sedang dikerjakan",
      review: "Ditinjau",
      done: "Selesai",
      cancelled: "Dibatalkan",
    },
  },
};
