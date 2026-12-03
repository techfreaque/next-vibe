import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Rata-rata jendela",
    titleShort: "Rata-rata jend.",
    description:
      "Rata-rata jendela bergulir untuk menghaluskan nilai dalam rentang tetap",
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
      size: {
        label: "Ukuran jendela",
        description: "Jumlah periode dalam jendela bergulir (1-500)",
      },
      result: {
        label: "Rata-rata jendela",
        description: "Deret waktu keluaran",
      },
      meta: { label: "Meta", description: "Metadata eksekusi node" },
    },
    success: {
      title: "Rata-rata jendela dihitung",
      description: "Deret rata-rata jendela dikembalikan",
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
        description: "Perhitungan rata-rata jendela gagal",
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
