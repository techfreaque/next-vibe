import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    titleShort: "Kredit gratis",
    title: "Pemberian kredit gratis",
    description: "Total kredit gratis yang diberikan di setiap interval",
    fields: {
      resolution: { label: "Resolusi", description: "Interval perhitungan" },
      range: { label: "Rentang", description: "Rentang waktu kueri" },
      lookback: {
        label: "Interval sebelumnya",
        description: "Interval tambahan sebelum awal rentang",
      },
      result: {
        label: "Kredit gratis",
        description: "Deret waktu hasil perhitungan",
      },
      meta: { label: "Metadata", description: "Metadata eksekusi node" },
    },
    success: {
      title: "Pemberian kredit gratis berhasil dihitung",
      description: "Deret waktu pemberian kredit gratis tersedia",
    },
    errors: {
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Autentikasi diperlukan",
      },
      forbidden: { title: "Akses ditolak", description: "Perlu akses admin" },
      server: { title: "Kesalahan server", description: "Kueri gagal" },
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
        description: "Permintaan gagal karena gangguan jaringan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan terlebih dahulu",
      },
    },
  },
};
