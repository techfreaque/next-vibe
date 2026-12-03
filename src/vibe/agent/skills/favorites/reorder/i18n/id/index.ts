import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    favorites: "Favorit",
  },
  post: {
    title: "Atur ulang urutan favorit",
    titleShort: "Atur urutan",
    description: "Susun ulang konfigurasi favorit Anda",
    positions: {
      label: "Posisi",
    },
    errors: {
      validation: {
        title: "Urutan tidak valid",
        description: "Periksa urutan yang dipilih, lalu coba lagi",
      },
      network: {
        title: "Gangguan koneksi",
        description: "Gagal menyimpan urutan baru. Coba lagi",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk mengatur urutan favorit",
      },
      forbidden: {
        title: "Izin ditolak",
        description: "Anda tidak memiliki izin untuk mengubah urutan favorit",
      },
      notFound: {
        title: "Favorit tidak ditemukan",
        description: "Favorit yang ingin diurutkan tidak ditemukan",
      },
      server: {
        title: "Terjadi kesalahan",
        description: "Gagal menyimpan urutan baru. Coba lagi",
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
        title: "Konflik urutan",
        description: "Urutannya sudah berubah. Muat ulang, lalu coba lagi",
      },
    },
    success: {
      title: "Urutan disimpan",
      description: "Favorit Anda sudah tersusun dalam urutan baru",
    },
  },
};
