import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Persilangan",
    titleShort: "Persilangan",
    description: "Aktif saat deret A melintasi di atas deret B",
    fields: {
      seriesA: { label: "Deret A", description: "Deret waktu masukan pertama" },
      seriesB: { label: "Deret B", description: "Deret waktu masukan kedua" },
      resolution: {
        label: "Resolusi",
        description: "Kerangka waktu perhitungan",
      },
      range: {
        label: "Rentang",
        description: "Rentang waktu yang dievaluasi",
      },
      lookback: {
        label: "Lookback",
        description: "Bar tambahan sebelum awal rentang untuk pemanasan",
      },
      signals: { label: "Sinyal", description: "Kejadian sinyal keluaran" },
    },
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      label: "Evaluasi",
      loadingText: "Mengevaluasi…",
    },
    success: {
      title: "Persilangan dievaluasi",
      description: "Kejadian sinyal dikembalikan",
    },
    errors: {
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Diperlukan akses admin",
      },
      server: {
        title: "Kesalahan server",
        description: "Evaluasi persilangan gagal",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      validation: {
        title: "Validasi gagal",
        description: "Parameter permintaan tidak valid",
      },
      notFound: { title: "Tidak ditemukan", description: "Tidak ditemukan" },
      conflict: { title: "Konflik", description: "Konflik" },
      network: {
        title: "Gangguan jaringan",
        description: "Permintaan jaringan gagal",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan terlebih dahulu",
      },
    },
  },
};
