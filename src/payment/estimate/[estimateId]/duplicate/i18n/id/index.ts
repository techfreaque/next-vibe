import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penawaran harga",
  tags: { payment: "pembayaran", estimate: "penawaran harga" },
  post: {
    title: "Duplikat penawaran",
    titleShort: "Duplikat penawaran",
    description: "Salin penawaran ini ke draf baru",
    form: {
      title: "Duplikat penawaran",
      description: "Salin penawaran ini ke draf baru",
    },
    response: {
      success: "Berhasil",
      message: "Pesan status",
      newEstimateId: "Penawaran baru",
      estimateNumber: "Nomor penawaran baru",
    },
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
      title: "Penawaran sudah disalin",
      description: "Draf penawaran baru sudah dibuat",
    },
  },
  estimateId: {
    label: "ID penawaran",
    description: "Penawaran yang akan disalin",
  },
  widget: {
    cancel: "Batal",
    loading: "Memuat penawaran",
    total: "Total",
    created: "Draf {{number}} dibuat dengan item yang sama.",
    back: "Kembali",
    submit: "Duplikat penawaran",
    viewDuplicate: "Buka salinan",
    duplicateNote: "Draf penawaran baru akan berisi item dan detail yang sama.",
  },
};
