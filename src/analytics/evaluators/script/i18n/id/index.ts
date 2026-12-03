import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Evaluasi skrip",
    titleShort: "Evaluasi skrip",
    description:
      "Jalankan evaluasi kustom dalam sandbox dengan isi fungsi yang Anda berikan",
    fields: {
      source: { label: "Sumber", description: "Deret waktu masukan" },
      resolution: {
        label: "Resolusi",
        description: "Interval waktu perhitungan",
      },
      range: {
        label: "Rentang",
        description: "Rentang waktu yang akan dievaluasi",
      },
      lookback: {
        label: "Data sebelum rentang",
        description: "Tambahkan bar sebelum awal rentang untuk inisialisasi",
      },
      fn: {
        label: "Fungsi",
        description:
          "Isi fungsi menerima array inputs dan mengembalikan SignalEvent[]",
      },
      signals: {
        label: "Sinyal",
        description: "Peristiwa sinyal yang dihasilkan",
      },
    },
    success: {
      title: "Skrip selesai dievaluasi",
      description: "Peristiwa sinyal tersedia",
    },
    errors: {
      unauthorized: {
        title: "Akses ditolak",
        description: "Perlu autentikasi",
      },
      forbidden: { title: "Akses ditolak", description: "Perlu akses admin" },
      server: {
        title: "Kesalahan server",
        description: "Evaluasi skrip gagal",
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
        description: "Permintaan jaringan gagal",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan terlebih dahulu",
      },
    },
  },
};
