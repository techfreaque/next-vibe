import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Penurunan tajam",
    titleShort: "Penurunan",
    description:
      "Memicu sinyal saat nilai merosot jauh di bawah rata-rata beberapa interval sebelumnya.",
    fields: {
      source: { label: "Sumber", description: "Deret waktu masukan" },
      resolution: { label: "Resolusi", description: "Interval penghitungan" },
      range: {
        label: "Rentang",
        description: "Rentang waktu yang akan dievaluasi",
      },
      lookback: {
        label: "Data historis",
        description:
          "Interval tambahan sebelum awal rentang untuk menyiapkan perhitungan",
      },
      window: {
        label: "Interval sebelumnya",
        description:
          "Jumlah interval sebelumnya yang dipakai untuk menghitung rata-rata acuan",
      },
      dropPct: {
        label: "Penurunan",
        description:
          "Picu sinyal jika nilainya kurang dari acuan × (1 − penurunan). 0.5 berarti turun 50%.",
      },
      minBaseline: {
        label: "Acuan minimum",
        description:
          "Abaikan interval dengan nilai acuan di bawah batas ini karena datanya terlalu sedikit.",
      },
      signals: {
        label: "Sinyal",
        description: "Peristiwa sinyal yang dihasilkan",
      },
    },
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      label: "Evaluasi",
      loadingText: "Mengevaluasi…",
    },
    success: {
      title: "Penurunan dievaluasi",
      description: "Hasil evaluasi berisi peristiwa sinyal",
    },
    errors: {
      unauthorized: {
        title: "Perlu autentikasi",
        description: "Autentikasi diperlukan",
      },
      forbidden: { title: "Akses ditolak", description: "Perlu akses admin" },
      server: {
        title: "Kesalahan server",
        description: "Gagal mengevaluasi penurunan",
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
