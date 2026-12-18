import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Ulangi refund yang menunggu saldo",
    titleShort: "Ulangi refund",
    description:
      "Mengirim ulang refund perlindungan yang ditolak penyedia karena saldo merchant kurang. Kredit tetap ada sampai refund terkonfirmasi; pelanggan menerima pemberitahuan setelah semuanya dikembalikan.",
    tag: "Pembayaran",
    submit: "Jalankan sekarang",
    fields: {
      limit: {
        label: "Maks. kasus",
        description: "Batas kasus per sekali jalan",
      },
    },
    response: {
      waitingCount: "Kasus menunggu",
      completedCount: "Dikembalikan penuh",
      stillWaitingCount: "Masih menunggu",
      noticesSent: "Pemberitahuan terkirim",
    },
    errors: {
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk sebagai admin",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Hanya admin yang bisa mengulang refund",
      },
      server: {
        title: "Kesalahan server",
        description: "Refund tidak bisa diulang",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan",
      },
      validation: {
        title: "Input tidak valid",
        description: "Periksa batasnya",
      },
    },
    success: {
      title: "Selesai",
      description: "Refund yang menunggu dikirim ulang ke penyedia",
    },
  },
  task: {
    name: "Ulangi refund yang menunggu saldo",
    description:
      "Setiap 30 menit: mengirim ulang refund yang ditolak karena saldo kurang",
  },
};
