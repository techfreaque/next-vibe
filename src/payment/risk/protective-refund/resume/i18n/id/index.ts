import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Refund perlindungan otomatis",
    titleShort: "Refund otomatis",
    description:
      "Memeriksa paket kredit yang dibeli bersama paket langganan baru 24 jam setelah pembelian: jika kredit langganan dan paket terpakai kurang dari 10%, refund perlindungan dibuka. Juga mengirim ulang refund yang ditolak karena saldo merchant kurang dan menyelesaikan refund yang terputus. Kredit tetap ada sampai refund terkonfirmasi; pelanggan menerima pemberitahuan setelah semuanya dikembalikan.",
    tag: "Pembayaran",
    submit: "Jalankan sekarang",
    fields: {
      limit: {
        label: "Maks. kasus",
        description: "Batas kasus per sekali jalan",
      },
    },
    response: {
      packsChecked: "Paket diperiksa",
      packsRefunded: "Paket direfund",
      packsDropped: "Paket dilewati",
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
    name: "Refund perlindungan otomatis",
    description:
      "Setiap 30 menit: memutuskan paket kredit dengan langganan tak terpakai 24 jam setelah pembelian dan mengirim ulang refund yang terputus atau ditolak karena saldo kurang",
  },
};
