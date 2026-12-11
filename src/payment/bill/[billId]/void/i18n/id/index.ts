import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Batalkan tagihan pemasok",
  titleShort: "Batalkan tagihan",
  description:
    "Tarik tagihan yang belum pernah disetujui, misalnya tercatat dua kali atau untuk pesanan yang salah. Tagihan tetap tersimpan sebagai dibatalkan dan tidak lagi dihitung sebagai tertagih.",
  billId: "Referensi tagihan",
  reason: "Alasan",
  reasonPlaceholder: "Misalnya: tercatat dua kali",
  status: "Status",
  voidedAt: "Dibatalkan pada",
  cancel: "Kembali",
  confirmTitle: "Batalkan tagihan ini?",
  confirm: "Batalkan tagihan",
  viewBill: "Kembali ke tagihan",
  notVoidable:
    "Hanya draf dan tagihan diterima yang bisa dibatalkan. Tagihan yang disetujui dikoreksi dengan nota kredit pemasok.",
  hasPayments:
    "Tagihan ini sudah dicocokkan dengan pembayaran. Batalkan pencocokan itu dulu.",
  success: {
    title: "Tagihan dibatalkan",
    description: "Jumlah pesanan bisa ditagih lagi.",
  },
  errors: {
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk untuk membatalkan tagihan",
    },
    validation: {
      title: "Periksa isian",
      description: "Tulis alasan maksimal 500 karakter",
    },
    server: {
      title: "Kesalahan server",
      description: "Tagihan tidak dibatalkan. Tidak ada yang berubah.",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi masalah. Tidak ada yang berubah.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Server tidak dapat dijangkau",
    },
    forbidden: {
      title: "Tanpa akses",
      description: "Perlu peran akuntan untuk membatalkan tagihan",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Tagihan tidak ditemukan",
    },
    conflict: {
      title: "Tidak bisa dibatalkan",
      description: "Tagihan sudah disetujui, dibayar, atau dibatalkan",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
  },
  tags: {
    payment: "pembayaran",
    bill: "tagihan",
  },
  enums: {
    billStatus: {
      DRAFT: "Draf",
      RECEIVED: "Diterima",
      APPROVED: "Disetujui",
      PAID: "Lunas",
      DISPUTED: "Disengketakan",
      VOIDED: "Dibatalkan",
    },
  },
};
