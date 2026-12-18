import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Sistem",
  get: {
    title: "Ekspor env produksi",
    titleShort: "Ekspor lingkungan",
    description:
      "Buat file .env siap produksi dengan nilai terdekripsi, petunjuk deploy, dan daftar periksa",
    tags: {
      exportEnv: "Ekspor env",
    },
    response: {
      content: {
        title: "Isi file env",
      },
      filename: {
        title: "Nama file",
      },
    },
    success: {
      title: "Env diekspor",
      description: "File env produksi berhasil dibuat",
    },
    widget: {
      copy: "Salin ke papan klip",
      copied: "Tersalin!",
      download: "Unduh .env.prod",
      instructions: "Salin file ini ke server Anda lalu mulai ulang aplikasi.",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Diperlukan akses admin",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Pengaturan tidak ditemukan",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal membuat file env",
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
      productionBuild: {
        title: "Tidak tersedia di build produksi",
        description:
          "Ekspor file env dari instance pengembanganmu. Server produksi tidak pernah membagikan rahasianya sendiri.",
      },
    },
  },
};
