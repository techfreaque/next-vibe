import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penawaran harga",
  tags: { payment: "pembayaran", estimate: "penawaran harga", lines: "item" },
  post: {
    title: "Hapus item penawaran",
    titleShort: "Hapus item",
    description: "Hapus satu item dari draf penawaran",
    form: {
      title: "Hapus item penawaran",
      description: "Hapus item ini dari penawaran",
    },
    response: {
      estimateId: "Penawaran",
      success: "Berhasil",
      message: "Pesan status",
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
        description: "Item tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Penawaran harus berstatus DRAFT agar item bisa dihapus",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Item dihapus",
      description: "Item sudah dihapus dari penawaran",
    },
  },
  lineId: { label: "ID item", description: "Item yang akan dihapus" },
  widget: {
    lineTotal: "Total item",
    back: "Kembali",
    submit: "Hapus item",
    removed: "Item sudah dihapus dari penawaran.",
    confirmTitle: "Hapus item ini?",
    confirmDescription:
      "Item akan dihapus permanen dari penawaran. Total akan dihitung ulang.",
    confirmButton: "Hapus",
    cancelButton: "Batal",
  },
};
