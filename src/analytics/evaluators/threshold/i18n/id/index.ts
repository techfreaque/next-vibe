import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  enums: {
    op: {
      gt: ">",
      lt: "<",
      gte: ">=",
      lte: "<=",
      eq: "==",
    },
  },
  post: {
    title: "Ambang batas",
    titleShort: "Ambang batas",
    description:
      "Memicu sinyal saat nilai dalam deret memenuhi perbandingan dengan konstanta.",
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
      op: {
        label: "Operator",
        description: "Operator perbandingan (>, <, >=, <=, ==)",
      },
      value: {
        label: "Ambang batas",
        description: "Nilai tetap yang dipakai sebagai pembanding",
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
      title: "Ambang batas dievaluasi",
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
        description: "Gagal mengevaluasi ambang batas",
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
