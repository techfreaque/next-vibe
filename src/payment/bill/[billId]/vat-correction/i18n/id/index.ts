import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Faktur koreksi sudah tiba",
  description:
    "Masukkan faktur koreksi dari pemasok. PPN lalu dikembalikan di bulan yang benar.",
  billId: "Tagihan",
  documentNumber: "Nomor faktur koreksi",
  documentNumberPlaceholder: "Seperti di dokumen",
  receivedOn: "Tiba pada",
  amount: "PPN yang dikembalikan",
  bookedOn: "Dibukukan pada",
  submit: "Bukukan koreksi",
  back: "Kembali",
  openBill: "Buka tagihan",
  success: {
    title: "Koreksi PPN dibukukan",
    description: "Koreksi ini masuk laporan PPN bulan pembukuannya.",
  },
  waiting: {
    title: "Faktur koreksi belum tiba",
    text: "Potongan dari pemasok mengurangi PPN yang Anda kreditkan. {{amount}} dikembalikan di bulan tibanya faktur koreksi. Jika tidak tiba, jumlah itu dibukukan pada {{date}}.",
  },
  booked: {
    withDocument:
      "PPN {{amount}} dikembalikan pada {{date}} dengan faktur koreksi {{number}}.",
    withoutDocument:
      "PPN {{amount}} dikembalikan pada {{date}}. Sampai hari itu faktur koreksi belum tiba.",
  },
  nothingWaiting: "Tidak ada koreksi PPN yang menunggu di tagihan ini.",
  invalidDay: "Pilih hari antara pembayaran {{date}} dan hari ini.",
  closedPeriod:
    "PPN ini milik {{date}}, tetapi periode itu sudah ditutup. Buka kembali, lalu bukukan koreksinya lagi.",
  overdue: {
    title: "Bukukan koreksi PPN yang lewat waktu",
    description:
      "Membukukan PPN dari potongan dan penghapusan yang faktur koreksinya tidak tiba tepat waktu.",
    booked: "Koreksi dibukukan",
    blocked: "Tertahan oleh periode tertutup",
  },
  errors: {
    unauthorized: {
      title: "Tidak diizinkan",
      description: "Perlu masuk",
    },
    validation: {
      title: "Kesalahan validasi",
      description: "Isi nomor dan hari tibanya dokumen",
    },
    server: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan internal",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan tidak dikenal",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Terjadi kesalahan jaringan",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Anda perlu peran akuntan untuk mengoreksi PPN",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Tagihan tidak ditemukan",
    },
    conflict: {
      title: "Konflik",
      description: "Tidak ada koreksi PPN yang menunggu di tagihan ini",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
  },
  tags: {
    payment: "pembayaran",
    bill: "tagihan pemasok",
  },
};
