import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "MACD",
    titleShort: "MACD",
    description:
      "Moving Average Convergence Divergence (MACD), indikator momentum yang mengikuti tren",
    fields: {
      source: { label: "Sumber", description: "Deret waktu masukan" },
      resolution: {
        label: "Resolusi",
        description: "Interval waktu perhitungan",
      },
      range: { label: "Rentang", description: "Rentang waktu yang dihitung" },
      lookback: {
        label: "Data sebelum rentang",
        description:
          "Jumlah interval tambahan sebelum rentang untuk inisialisasi",
      },
      fastPeriod: {
        label: "Periode cepat",
        description: "Periode EMA cepat (1–100)",
      },
      slowPeriod: {
        label: "Periode lambat",
        description: "Periode EMA lambat (1–200)",
      },
      signalPeriod: {
        label: "Periode sinyal",
        description: "Periode EMA untuk garis sinyal (1–50)",
      },
      macd: {
        label: "MACD",
        description: "Garis MACD (EMA cepat − EMA lambat)",
      },
      signal: {
        label: "Sinyal",
        description: "Garis sinyal (EMA dari garis MACD)",
      },
      histogram: {
        label: "Histogram",
        description: "Histogram (MACD − sinyal)",
      },
      meta: { label: "Metadata", description: "Metadata eksekusi node" },
    },
    success: {
      title: "MACD berhasil dihitung",
      description: "Deret MACD, sinyal, dan histogram tersedia",
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      forbidden: { title: "Akses ditolak", description: "Perlu akses admin" },
      server: {
        title: "Kesalahan server",
        description: "Gagal menghitung MACD",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      validation: {
        title: "Validasi gagal",
        description: "Parameter permintaan tidak valid",
      },
      notFound: { title: "Tidak ditemukan", description: "Tidak ditemukan" },
      conflict: { title: "Konflik", description: "Konflik" },
      network: {
        title: "Kesalahan jaringan",
        description: "Permintaan melalui jaringan gagal",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan terlebih dahulu",
      },
    },
  },
};
