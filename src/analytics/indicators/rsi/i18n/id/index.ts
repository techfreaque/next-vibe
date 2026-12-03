import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "RSI",
    titleShort: "RSI",
    description:
      "Indeks Kekuatan Relatif untuk mengukur momentum pada skala 0-100",
    fields: {
      source: { label: "Sumber", description: "Deret waktu masukan" },
      resolution: {
        label: "Resolusi",
        description: "Kerangka waktu perhitungan",
      },
      range: {
        label: "Rentang",
        description: "Rentang waktu yang dihitung",
      },
      lookback: {
        label: "Lookback",
        description: "Bar tambahan sebelum awal rentang untuk pemanasan",
      },
      period: {
        label: "Periode",
        description: "Jumlah periode (2-100)",
      },
      result: { label: "RSI", description: "Deret waktu keluaran" },
      meta: { label: "Meta", description: "Metadata eksekusi node" },
    },
    success: {
      title: "RSI dihitung",
      description: "Deret RSI dikembalikan",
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
        description: "Perhitungan RSI gagal",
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
