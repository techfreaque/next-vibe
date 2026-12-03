import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penawaran harga",
  tags: { payment: "pembayaran", estimate: "penawaran harga" },
  post: {
    title: "Tolak penawaran",
    titleShort: "Tolak penawaran",
    description: "Tandai penawaran sebagai ditolak oleh pelanggan",
    form: {
      title: "Tolak penawaran",
      description: "Tandai penawaran sebagai ditolak oleh pelanggan",
    },
    response: { success: "Berhasil", message: "Pesan status" },
    errors: {
      unauthorized: {
        title: "Perlu autentikasi",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Kesalahan internal pada server",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan",
      },
      forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
      notFound: {
        title: "Tidak ditemukan",
        description: "Penawaran tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Tindakan ini tidak tersedia untuk status saat ini",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Penawaran ditandai sebagai ditolak oleh pelanggan",
    },
  },
  estimateId: {
    label: "ID penawaran",
    description: "Penawaran yang akan ditandai",
  },
  widget: {
    loading: "Memuat penawaran",
    unavailable: "Hanya penawaran yang sudah dikirim yang bisa ditolak.",
    total: "Total",
    back: "Kembali",
    submit: "Tolak penawaran",
    declined: "Penawaran ditandai sebagai ditolak.",
    confirmTitle: "Tolak penawaran ini?",
    confirmDescription:
      "Penawaran akan ditandai sebagai ditolak. Tindakan ini tidak bisa diurungkan.",
    confirmButton: "Tolak",
    cancelButton: "Batal",
  },
};
