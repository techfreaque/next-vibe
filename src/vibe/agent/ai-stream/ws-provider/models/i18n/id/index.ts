import type { translations as enTranslations } from "../en";

/**
 * English translations for WS Provider Models endpoint
 */

export const translations: typeof enTranslations = {
  category: "Model AI",
  tags: {
    models: "model",
    aiModels: "ai-models",
  },
  get: {
    title: "Daftar model AI",
    titleShort: "Model AI",
    description:
      "Tampilkan semua model AI yang tersedia, beserta harga dan kemampuannya",
    response: {
      models: {
        title: "Model",
      },
      id: {
        content: "ID model",
      },
      name: {
        content: "Nama",
      },
      provider: {
        content: "Penyedia",
      },
      category: {
        content: "Kategori",
      },
      description: {
        content: "Deskripsi",
      },
      contextWindow: {
        content: "Jendela konteks",
      },
      supportsTools: {
        content: "Mendukung alat",
      },
      creditCost: {
        content: "Biaya kredit",
      },
    },
    success: {
      title: "Daftar model dimuat",
      description: "Daftar model AI berhasil dimuat",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Gagal terhubung ke server",
      },
      unauthorized: {
        title: "Perlu autentikasi",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Model tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memuat model",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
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
