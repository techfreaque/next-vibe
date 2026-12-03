import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Delta",
    titleShort: "Delta",
    description:
      "Selisih antara dua nilai berurutan untuk mengukur laju perubahan",
    fields: {
      source: { label: "Sumber", description: "Deret waktu masukan" },
      resolution: { label: "Resolusi", description: "Interval perhitungan" },
      range: { label: "Rentang", description: "Rentang waktu perhitungan" },
      lookback: {
        label: "Interval sebelumnya",
        description:
          "Interval tambahan sebelum awal rentang untuk menyiapkan perhitungan",
      },
      result: { label: "Delta", description: "Deret waktu hasil perhitungan" },
      meta: { label: "Metadata", description: "Metadata eksekusi node" },
    },
    success: {
      title: "Delta berhasil dihitung",
      description: "Deret waktu delta tersedia",
    },
    errors: {
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Autentikasi diperlukan",
      },
      forbidden: { title: "Akses ditolak", description: "Perlu akses admin" },
      server: {
        title: "Kesalahan server",
        description: "Gagal menghitung delta",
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
        description: "Permintaan gagal karena gangguan jaringan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan terlebih dahulu",
      },
    },
  },
};
