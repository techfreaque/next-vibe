import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Pengguna diblokir",
    titleShort: "Pengguna diblokir",
    description: "Jumlah pengguna yang diblokir per interval waktu",
    fields: {
      resolution: {
        label: "Resolusi",
        description: "Interval waktu perhitungan",
      },
      range: {
        label: "Rentang",
        description: "Rentang waktu untuk mengambil data",
      },
      lookback: {
        label: "Interval tambahan",
        description: "Interval tambahan sebelum awal rentang",
      },
      result: {
        label: "Pengguna diblokir",
        description: "Deret waktu keluaran",
      },
      meta: { label: "Metadata", description: "Metadata eksekusi node" },
    },
    success: {
      title: "Data pengguna yang diblokir",
      description: "Deret waktu pengguna yang diblokir tersedia",
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses admin diperlukan",
      },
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
        description: "Permintaan jaringan gagal",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan terlebih dahulu",
      },
    },
  },
};
