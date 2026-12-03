import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Pita Bollinger",
    titleShort: "Bollinger",
    description:
      "Hitung pita atas, tengah (SMA), dan bawah dengan deviasi standar",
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
      period: {
        label: "Periode",
        description: "Jumlah periode (2–200)",
      },
      stdDev: {
        label: "Pengali deviasi standar",
        description: "Faktor pengali deviasi standar (0.1–5)",
      },
      upper: {
        label: "Pita atas",
        description: "Deret waktu pita atas Bollinger",
      },
      middle: {
        label: "Pita tengah",
        description: "Deret waktu pita tengah (SMA)",
      },
      lower: {
        label: "Pita bawah",
        description: "Deret waktu pita bawah Bollinger",
      },
      meta: { label: "Metadata", description: "Metadata eksekusi node" },
    },
    success: {
      title: "Pita Bollinger berhasil dihitung",
      description: "Deret pita atas, tengah, dan bawah tersedia",
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      forbidden: { title: "Akses ditolak", description: "Perlu akses admin" },
      server: {
        title: "Kesalahan server",
        description: "Gagal menghitung pita Bollinger",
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
