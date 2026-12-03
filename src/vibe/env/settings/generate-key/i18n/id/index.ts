import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Sistem",
  get: {
    title: "Buat kunci rahasia",
    titleShort: "Buat kunci",
    description:
      "Buat kunci heksadesimal acak 64 karakter yang aman secara kriptografis",
    tags: {
      generateKey: "Buat kunci",
    },
    response: {
      key: {
        title: "Hasil pembuatan kunci",
      },
    },
    success: {
      title: "Kunci dibuat",
      description: "Kunci aman berhasil dibuat",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses admin diperlukan",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tidak ditemukan",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal membuat kunci",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
    },
  },
};
