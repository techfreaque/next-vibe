import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penagihan",
  tags: {
    payment: "payment",
    invoice: "invoice",
    ar: "ar",
  },
  post: {
    title: "Batalkan faktur",
    titleShort: "Batalkan faktur",
    description:
      "Batalkan faktur draf atau faktur yang masih terbuka. Faktur lunas tidak bisa dibatalkan. Jika ada jurnal, sistem membalik jurnal tersebut.",
    form: {
      title: "Batalkan faktur",
      description: "Tindakan ini tidak dapat diurungkan.",
    },
    response: {
      success: "Faktur dibatalkan",
      message: "Pesan status",
    },
    errors: {
      openingItem:
        "Faktur ini berasal dari impor saldo awal. Batalkan impor tersebut, atau tutup dengan nota kredit atau penghapusan saat pembayaran.",
      appliedPayments:
        "Faktur yang sudah menerima pembayaran atau alokasi kredit tidak bisa dibatalkan.",
      reversalPosting:
        "Periksa jurnal asli dan pastikan periode akuntansi masih terbuka sebelum membatalkan.",
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan server internal",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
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
        title: "Faktur tidak bisa dibatalkan",
        description: "Faktur lunas tidak bisa dibatalkan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Faktur berhasil dibatalkan",
    },
  },
  invoiceId: {
    label: "ID faktur",
    description: "ID faktur yang ingin dibatalkan",
    placeholder: "Masukkan ID faktur",
  },
  widget: {
    customerAfter:
      "Pelanggan tidak menerima email atau dokumen baru. Tautan yang sudah dibagikan menunjukkan bahwa faktur dibatalkan. Jika salinannya sudah dikirim, beri tahu pelanggan bahwa faktur tidak perlu dibayar.",
    invoice: "Faktur",
    total: "Total faktur",
    customer: "Pelanggan",
    openInvoice: "Buka faktur",
    retry: "Coba lagi",
    loading: "Memuat faktur…",
    unavailable: "Faktur tidak tersedia",
    reversal:
      "Jurnal pembalik bertanggal hari ini akan menghapus sisa piutang.",
    cancelOnly: "Sistem akan membatalkan faktur.",
    ineligible:
      "Hanya draf atau faktur yang belum menerima pembayaran maupun alokasi kredit yang dapat dibatalkan.",
    back: "Kembali",
    submit: "Batalkan faktur",
    warning:
      "Tindakan ini tidak dapat diurungkan. Pembatalan faktur bersifat permanen.",
    confirm: "Batalkan faktur",
    voided: "Faktur dibatalkan",
    backToList: "Kembali ke daftar faktur",
  },
};
