import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cleanup: {
    tag: "Pemeliharaan",
    post: {
      title: "Pembersihan klaim idempotensi",
      titleShort: "Pembersihan klaim",
      description:
        "Menghapus klaim idempotensi yang lebih tua dari 24 jam, sedikit demi sedikit",
      container: {
        title: "Hasil pembersihan",
        description: "Klaim kedaluwarsa yang dihapus pada proses ini",
      },
      response: {
        deleted: "Klaim dihapus",
        batches: "Batch",
        retentionHours: "Retensi (jam)",
      },
      success: {
        title: "Klaim dibersihkan",
        description: "Klaim idempotensi yang kedaluwarsa sudah dihapus",
      },
    },
    errors: {
      server: {
        title: "Pembersihan gagal",
        description:
          "Klaim idempotensi yang kedaluwarsa tidak bisa dihapus. Proses berikutnya akan mencoba lagi.",
      },
    },
    name: "Pembersihan klaim idempotensi",
    description: "Penghapusan klaim idempotensi kedaluwarsa setiap jam",
  },
};
