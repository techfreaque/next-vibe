import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Balikkan penerimaan pembayaran pelanggan",
  description:
    "Catat alasan koreksi penerimaan ini. Entri awal tetap tercatat di jurnal.",
  invoiceId: "Referensi faktur",
  entryId: "Referensi pembukuan penerimaan",
  date: "Tanggal pembalikan",
  reason: "Alasan pembalikan",
  reasonPlaceholder: "Misalnya, bank mengembalikan pembayaran ini",
  datePlaceholder: "Hari ini",
  viewInvoice: "Lihat faktur",
  reversal: "Entri pembalikan",
  originalDate: "Tanggal penerimaan awal",
  receiptAmount: "Jumlah penerimaan",
  postingStatus: "Status pembukuan",
  viewReversal: "Lihat entri pembalikan",
  cancel: "Batal",
  confirmTitle: "Bukukan pembalikan penerimaan ini?",
  confirm: "Bukukan pembalikan",
  success: {
    title: "Penerimaan pembayaran dibalik",
    description: "Saldo faktur sudah disesuaikan dengan pembalikan.",
  },
  invalidDate:
    "Pilih tanggal mulai dari tanggal penerimaan awal hingga hari ini.",
  noPeriod: "Tidak ada periode akuntansi terbuka untuk tanggal ini.",
  invalidReceipt: "Penerimaan ini tidak bisa dibalik untuk faktur ini.",
  advanceUsed:
    "Sebagian kelebihan bayar dari penerimaan ini sudah dipakai untuk faktur lain. Batalkan pemakaian itu dulu.",
  invalidLines:
    "Item penerimaan yang tersimpan tidak lengkap atau tercatat untuk mata uang atau perusahaan lain.",
  errors: {
    unauthorized: {
      title: "Perlu autentikasi",
      description: "Autentikasi diperlukan",
    },
    validation: {
      title: "Kesalahan validasi",
      description: "Parameter pembayaran tidak valid",
    },
    server: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan internal pada server",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan yang tidak diketahui",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Terjadi kesalahan jaringan",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Akses ditolak",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Faktur tidak ditemukan",
    },
    conflict: {
      title: "Konflik",
      description: "Faktur sudah lunas atau dibatalkan",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
  },
  tags: { payment: "pembayaran", invoice: "faktur" },
};
