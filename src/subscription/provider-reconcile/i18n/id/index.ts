import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Rekonsiliasi langganan",
    titleShort: "Rekonsiliasi paket",
    description:
      "Baca ulang langganan Stripe dan Whop yang masih aktif melewati tanggal berakhirnya dari penyedia, lalu terapkan hasilnya melalui alur webhook. Juga menghentikan paket yang sudah kami akhiri tetapi masih diperpanjang penyedia.",
    tag: "Pembayaran",
    container: {
      title: "Rekonsiliasi langganan",
      description:
        "Paket yang melewati tanggal pembatalan atau akhir periode diperiksa ulang ke penyedia",
    },
    fields: {
      graceHours: {
        label: "Masa tenggang (jam)",
        description: "Hanya paket yang terlambat minimal selama ini",
      },
      limit: {
        label: "Maksimum paket",
        description: "Batas atas paket yang diperiksa per eksekusi",
      },
      dryRun: {
        label: "Uji coba",
        description: "Periksa dan hitung saja, tanpa mengubah data",
      },
    },
    response: {
      checkedCount: "Paket diperiksa",
      endedCount: "Paket berakhir",
      updatedCount: "Paket diperbarui",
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
        description: "Hanya admin yang dapat merekonsiliasi langganan",
      },
      server: {
        title: "Kesalahan server",
        description: "Langganan gagal direkonsiliasi",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan",
      },
      validation: {
        title: "Masukan tidak valid",
        description: "Periksa nilai jam dan batas",
      },
    },
    success: {
      title: "Langganan direkonsiliasi",
      description:
        "Paket yang melewati batas waktu telah diperiksa ke Stripe dan Whop",
    },
  },
  task: {
    name: "Rekonsiliasi langganan",
    description:
      "Setiap jam: membaca ulang paket Stripe dan Whop yang masih aktif setelah tanggal berakhir dan menghentikan paket yang sudah kami akhiri tetapi masih diperpanjang",
  },
};
