/* eslint-disable i18next/no-literal-string */
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { cortex: "Cortex" },
  post: {
    title: "Periksa file Cortex",
    description:
      "Periksa file mana yang bisa Anda buka dari jalur yang diberikan di Cortex.",
    paths: "Jalur file",
    submit: "Periksa file",
    available: "Tersedia",
    unavailable: "File tidak tersedia",
    success: {
      title: "Pemeriksaan selesai",
      description: "Cortex telah memeriksa semua jalur.",
    },
    errors: {
      validation: {
        title: "Masukan tidak valid",
        description: "Periksa jalur file",
      },
      network: {
        title: "Luring",
        description: "Server tidak dapat dijangkau",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk terlebih dahulu",
      },
      forbidden: {
        title: "Tidak ada akses",
        description: "Anda tidak dapat membaca ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tidak ada file di jalur ini",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi gangguan pada server",
      },
      unknown: {
        title: "Kesalahan",
        description: "Terjadi kesalahan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau buang perubahan terlebih dahulu",
      },
      conflict: {
        title: "Konflik",
        description: "Versi tidak cocok",
      },
    },
  },
};
