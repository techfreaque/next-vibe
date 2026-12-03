import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penagihan",
  tags: {
    payment: "pembayaran",
    invoice: "faktur",
    lines: "item",
  },
  post: {
    title: "Hapus item faktur",
    titleShort: "Hapus item",
    description: "Hapus satu item dari draf faktur",
    form: {
      title: "Hapus item",
      description: "Hapus item ini secara permanen dari faktur",
    },
    response: {
      invoiceId: "Faktur",
      success: "Item dihapus",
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
        description: "Item tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Faktur tidak berstatus draf",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Item sudah dihapus dari faktur",
    },
  },
  lineId: {
    label: "ID item",
    description: "ID item yang akan dihapus",
    placeholder: "Masukkan ID item",
  },
  widget: {
    lineActions: "Tindakan",
    remove: "Hapus",
    removeNamed: "Hapus item {{description}}",
    cancel: "Batal",
    lineTotal: "Total item",
    back: "Kembali",
    submit: "Hapus item",
    warning: "Item akan dihapus permanen dari faktur.",
    confirm: "Hapus item",
    removed: "Item sudah dihapus",
  },
};
