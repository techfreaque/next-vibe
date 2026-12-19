import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    favorites: "Favorit",
  },
  post: {
    title: "Hapus favorit",
    titleShort: "Hapus",
    description: "Hapus beberapa favorit sekaligus",
    ids: {
      label: "ID favorit",
    },
    errors: {
      validation: {
        title: "Permintaan tidak valid",
        description: "Periksa favorit yang dipilih, lalu coba lagi",
      },
      network: {
        title: "Gangguan koneksi",
        description: "Gagal menghapus favorit. Coba lagi",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk menghapus favorit",
      },
      forbidden: {
        title: "Izin ditolak",
        description: "Anda tidak memiliki izin untuk menghapus favorit ini",
      },
      notFound: {
        title: "Favorit tidak ditemukan",
        description: "Favorit yang ingin dihapus tidak ditemukan",
      },
      server: {
        title: "Terjadi kesalahan",
        description: "Gagal menghapus favorit. Coba lagi",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi kesalahan tak terduga. Coba lagi",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan Anda belum disimpan",
      },
      conflict: {
        title: "Penghapusan terhambat",
        description: "Favorit ini sudah berubah. Muat ulang, lalu coba lagi",
      },
    },
    widget: {
      submit: "Hapus favorit",
    },
    success: {
      title: "Favorit dihapus",
      description: "Favorit yang dipilih sudah dihapus",
    },
  },
};
