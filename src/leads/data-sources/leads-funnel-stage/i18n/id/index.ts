import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  enums: {
    stage: {
      leads: "Semua prospek",
      humans: "Prospek selain bot",
      firstChats: "Sudah memulai percakapan",
      signups: "Sudah mendaftar",
      emailConfirmed: "Email terkonfirmasi",
      payers: "Sudah membayar",
    },
  },
  post: {
    title: "Tahap konversi prospek",
    titleShort: "Tahap konversi",
    description:
      "Lihat jumlah prospek baru per interval dan berapa yang mencapai tahap konversi yang dipilih. Bot hanya dihitung pada tahap pertama.",
    fields: {
      resolution: { label: "Resolusi", description: "Interval penghitungan" },
      range: {
        label: "Rentang",
        description: "Rentang waktu yang akan diambil datanya",
      },
      lookback: {
        label: "Data historis",
        description: "Interval tambahan sebelum awal rentang",
      },
      stage: {
        label: "Tahap",
        description: "Tahap konversi yang akan dihitung",
      },
      result: {
        label: "Jumlah prospek pada tahap ini",
        description: "Deret waktu hasil",
      },
      meta: { label: "Metadata", description: "Metadata eksekusi node" },
    },
    success: {
      title: "Data tahap konversi prospek",
      description: "Deret waktu untuk tahap konversi tersedia",
    },
    errors: {
      unauthorized: {
        title: "Perlu autentikasi",
        description: "Autentikasi diperlukan",
      },
      forbidden: { title: "Akses ditolak", description: "Perlu akses admin" },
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
