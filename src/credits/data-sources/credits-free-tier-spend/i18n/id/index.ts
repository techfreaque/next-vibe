import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    titleShort: "Pemakaian paket gratis",
    title: "Pemakaian kredit gratis (selaras batas publik)",
    description:
      "Kredit gratis yang dipakai tamu dan pengguna gratis yang masuk. Menggunakan sumbu yang sama dengan Pemakaian Hari Ini pada batas harian publik, dikelompokkan berdasarkan tengah malam waktu lokal server.",
    fields: {
      resolution: {
        label: "Resolusi",
        description: "Kerangka waktu perhitungan",
      },
      range: {
        label: "Rentang",
        description: "Rentang waktu kueri",
      },
      lookback: {
        label: "Lookback",
        description: "Bar tambahan sebelum awal rentang",
      },
      result: {
        label: "Pemakaian paket gratis",
        description: "Deret waktu keluaran",
      },
      meta: { label: "Meta", description: "Metadata eksekusi node" },
    },
    success: {
      title: "Pemakaian kredit gratis dihitung",
      description: "Deret pemakaian kredit gratis dikembalikan",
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
      server: { title: "Kesalahan server", description: "Kueri gagal" },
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
