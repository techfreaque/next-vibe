import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Rekonsiliasi NOWPayments",
    titleShort: "Rekonsiliasi kripto",
    description:
      "Baca ulang checkout kripto yang belum selesai dari NOWPayments dan tuntaskan melalui alur yang sama seperti IPN bertanda tangan.",
    tag: "Pembayaran",
    container: {
      title: "Rekonsiliasi NOWPayments",
      description:
        "Checkout yang memiliki ID pembayaran tersimpan diperiksa ulang terhadap NOWPayments",
    },
    fields: {
      lookbackDays: {
        label: "Rentang mundur (hari)",
        description: "Hanya checkout yang dibuka dalam jumlah hari ini",
      },
      limit: {
        label: "Maksimum checkout",
        description: "Batas atas pembayaran yang diambil per eksekusi",
      },
      dryRun: {
        label: "Uji coba",
        description: "Hanya menghitung, tanpa mengubah data",
      },
    },
    response: {
      checkedCount: "Checkout diperiksa",
      updatedCount: "Checkout diperbarui",
      failedCount: "Pencarian gagal",
      dryRun: "Uji coba",
    },
    errors: {
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Masuk sebagai admin untuk menjalankan ini",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Hanya admin yang dapat merekonsiliasi pembayaran",
      },
      server: {
        title: "Kesalahan server",
        description: "Pembayaran NOWPayments gagal direkonsiliasi",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan",
      },
      validation: {
        title: "Masukan tidak valid",
        description: "Periksa nilai hari dan batas",
      },
    },
    success: {
      title: "Pembayaran direkonsiliasi",
      description:
        "Checkout kripto yang belum selesai telah diperiksa terhadap NOWPayments",
    },
  },
  task: {
    name: "Rekonsiliasi NOWPayments",
    description:
      "Per jam: checkout kripto belum selesai yang memiliki ID pembayaran tersimpan dibaca ulang dari NOWPayments",
  },
};
