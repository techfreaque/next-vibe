import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    favorites: "Favorit",
  },
  post: {
    title: "Tambah favorit",
    titleShort: "Tambah",
    description: "Tambahkan beberapa favorit dalam satu permintaan",
    favorites: {
      label: "Favorit",
      description:
        "Satu entri per favorit: ID skill atau skill__varian plus pilihan model opsional",
    },
    errors: {
      validation: {
        title: "Permintaan tidak valid",
        description: "Periksa favoritnya lalu coba lagi",
      },
      network: {
        title: "Gangguan koneksi",
        description: "Favoritmu belum ditambahkan. Coba lagi",
      },
      unauthorized: {
        title: "Masuk dulu",
        description: "Masuk untuk menambahkan favorit",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Kamu tidak bisa menambahkan favorit ini",
      },
      notFound: {
        title: "Skill tidak ditemukan",
        description: "Salah satu skill ini sudah tidak ada",
      },
      server: {
        title: "Ada yang salah",
        description: "Favoritmu belum ditambahkan. Coba lagi",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi sesuatu yang tak terduga. Coba lagi",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahanmu belum disimpan",
      },
      conflict: {
        title: "Sudah ditambahkan",
        description: "Favorit ini sudah berubah. Muat ulang lalu coba lagi",
      },
    },
    widget: {
      submit: "Tambahkan favorit",
      summary: "{{created}} ditambahkan, {{failed}} gagal ditambahkan",
      created: "Ditambahkan",
      failed: "Gagal ditambahkan",
    },
    success: {
      title: "Favorit ditambahkan",
      description: "Favoritmu siap di pemilih",
    },
  },
};
