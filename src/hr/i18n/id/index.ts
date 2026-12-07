import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Karyawan",
  enums: {
    employmentType: {
      fullTime: "Penuh waktu",
      partTime: "Paruh waktu",
      contractor: "Kontraktor",
      intern: "Magang",
    },
    timeOffUnit: {
      days: "Hari",
      hours: "Jam",
    },
    timeOffStatus: {
      draft: "Draf",
      submitted: "Menunggu persetujuan",
      approved: "Disetujui",
      refused: "Ditolak",
      cancelled: "Dibatalkan",
    },
  },
};
