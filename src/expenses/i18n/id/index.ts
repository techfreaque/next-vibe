import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pengeluaran",
  enums: {
    reportStatus: {
      draft: "Draf",
      submitted: "Diajukan",
      approved: "Disetujui",
      refused: "Ditolak",
      posted: "Diposting",
      paid: "Sudah diganti",
      cancelled: "Dibatalkan",
    },
    paidBy: {
      employee: "Karyawan (diganti)",
      company: "Perusahaan",
    },
  },
};
