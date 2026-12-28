import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Batalkan pembayaran pemasok",
  description:
    "Catat alasan pembayaran ini dikoreksi. Jurnal aslinya tetap ada.",
  billId: "Referensi tagihan",
  entryId: "Referensi posting pembayaran",
  date: "Tanggal pembalikan",
  reason: "Alasan pembalikan",
  reasonPlaceholder: "Misalnya, bank mengembalikan transfer",
  datePlaceholder: "Hari ini",
  viewBill: "Lihat tagihan",
  reversal: "Jurnal pembalikan",
  originalDate: "Tanggal pembayaran",
  paymentAmount: "Jumlah pembayaran",
  postingStatus: "Status posting",
  viewReversal: "Lihat jurnal pembalikan",
  cancel: "Batal",
  confirmTitle: "Posting pembalikan pembayaran ini?",
  confirm: "Posting pembalikan",
  success: {
    title: "Pembayaran dibalik",
    description: "Saldo tagihan kini mencerminkan pembalikan.",
  },
  noPayments:
    "Tidak ada pembayaran yang sudah dibukukan pada dokumen ini yang bisa dibatalkan.",
  invalidDate: "Pilih tanggal dari tanggal pembayaran sampai hari ini.",
  noPeriod: "Tidak ada periode akuntansi terbuka untuk tanggal ini.",
  invalidPayment: "Pembayaran ini tidak dapat dibalik untuk tagihan ini.",
  advanceUsed:
    "Sebagian kelebihan bayar dari pembayaran ini sudah diterapkan ke tagihan lain. Batalkan penerapan itu dulu.",
  invalidLines:
    "Baris pembayaran yang tersimpan tidak lengkap atau milik mata uang atau perusahaan lain.",
  errors: {
    unauthorized: {
      title: "Tidak diizinkan",
      description: "Perlu masuk",
    },
    validation: {
      title: "Kesalahan validasi",
      description: "Data pembalikan tidak valid",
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
      description: "Perlu peran akuntan untuk membalik pembayaran",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Tagihan tidak ditemukan",
    },
    conflict: {
      title: "Konflik",
      description: "Pembayaran ini sudah dibalik atau tidak dapat dibalik",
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
