import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Tandai pembayaran tertunda sebagai kedaluwarsa",
    titleShort: "Tutup pembayaran tertunda",
    description:
      "Tandai checkout yang tak kunjung dibayar sebagai kedaluwarsa agar daftar pembayaran dan laporan konversi tetap akurat.",
    tag: "Pembayaran",
    container: {
      title: "Tandai pembayaran tertunda sebagai kedaluwarsa",
      description:
        "Checkout yang masih tertunda setelah batas waktu belum dibayar",
    },
    fields: {
      olderThanHours: {
        label: "Lebih lama dari (jam)",
        description:
          "Checkout tertunda yang sudah melewati batas waktu ini akan kedaluwarsa",
      },
      dryRun: {
        label: "Simulasi",
        description: "Hitung tanpa mengubah data",
      },
    },
    response: {
      expiredCount: "Checkout kedaluwarsa",
      dryRun: "Simulasi",
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Masuk sebagai admin untuk menjalankan tindakan ini",
      },
      forbidden: {
        title: "Akses ditolak",
        description:
          "Hanya admin yang dapat menandai pembayaran sebagai kedaluwarsa",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal menandai pembayaran tertunda sebagai kedaluwarsa",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan",
      },
      validation: {
        title: "Input tidak valid",
        description: "Periksa jumlah jam",
      },
    },
    success: {
      title: "Pembayaran tertunda ditandai kedaluwarsa",
      description:
        "Checkout yang melewati batas waktu sudah ditandai kedaluwarsa",
    },
  },
  task: {
    name: "Tandai pembayaran tertunda sebagai kedaluwarsa",
    description:
      "Setiap jam, checkout yang masih tertunda setelah 24 jam ditandai kedaluwarsa",
  },
};
