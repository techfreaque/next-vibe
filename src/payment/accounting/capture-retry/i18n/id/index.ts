import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Ulangi pencatatan pembayaran",
    titleShort: "Ulangi pencatatan",
    description:
      "Mencatat ulang pembayaran yang webhook-nya tiba sebelum muncul di buku besar penyedia. Whop, Stripe, dan NOWPayments, dengan jeda yang makin panjang di antara percobaan.",
    tag: "Pembayaran",
    submit: "Jalankan sekarang",
    yes: "Ya",
    no: "Tidak",
    fields: {
      whopPaymentId: {
        label: "ID pembayaran Whop",
        description:
          "Ulangi pembukuan satu penjualan Whop yang sudah terverifikasi",
      },
      limit: {
        label: "Maks. pembayaran",
        description: "Batas pembayaran per sekali jalan",
      },
      dryRun: {
        label: "Uji coba",
        description: "Hanya hitung yang jatuh tempo, tidak mencatat apa pun",
      },
    },
    response: {
      dueCount: "Jatuh tempo sekarang",
      postedCount: "Tercatat",
      pendingCount: "Masih menunggu",
      abandonedCount: "Dihentikan, catat manual",
      dryRun: "Uji coba",
    },
    errors: {
      saleNotFound: {
        title: "ID pembayaran Whop",
        description: "Penjualan Whop terverifikasi yang cocok tidak ditemukan",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk sebagai admin untuk menjalankan ini",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Hanya admin yang bisa mengulang pencatatan pembayaran",
      },
      server: {
        title: "Kesalahan server",
        description: "Pencatatan pembayaran tidak bisa diulang",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi masalah",
      },
      validation: {
        title: "Input tidak valid",
        description: "Periksa batasnya",
      },
    },
    success: {
      title: "Pengulangan selesai",
      description: "Pembayaran jatuh tempo sudah dicek ke penyedia",
    },
  },
  task: {
    name: "Ulangi pencatatan pembayaran",
    description:
      "Setiap 10 menit: mencatat pembayaran yang webhook-nya tiba sebelum buku besar penyedia",
  },
};
