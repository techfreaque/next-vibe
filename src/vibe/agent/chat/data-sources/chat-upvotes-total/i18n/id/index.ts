import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Total suara positif untuk pesan chat",
    titleShort: "Suara positif",
    description:
      "Total suara positif untuk pesan di setiap interval. Hanya chat pengguna yang dihitung. Utas agen di latar belakang, salinan dari instans lain, dan akun admin dikecualikan. Chat incognito tidak pernah disimpan.",
    fields: {
      resolution: { label: "Resolusi", description: "Interval perhitungan" },
      range: { label: "Rentang", description: "Rentang waktu kueri" },
      lookback: {
        label: "Interval sebelumnya",
        description: "Interval tambahan sebelum awal rentang",
      },
      result: {
        label: "Suara positif",
        description: "Deret waktu hasil perhitungan",
      },
      meta: { label: "Metadata", description: "Metadata eksekusi node" },
    },
    success: {
      title: "Jumlah suara positif berhasil dihitung",
      description: "Deret waktu suara positif tersedia",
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
