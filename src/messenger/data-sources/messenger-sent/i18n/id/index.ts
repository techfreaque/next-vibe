import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  enums: {
    messageType: {
      all: "Semua jenis",
      system: "Sistem",
      transactional: "Transaksional",
      notification: "Notifikasi",
      marketing: "Pemasaran",
      leadCampaign: "Kampanye prospek",
      userCommunication: "Pesan pengguna",
    },
  },
  post: {
    title: "Pesan terkirim",
    titleShort: "Pesan terkirim",
    description: "Jumlah pesan keluar yang terkirim di setiap interval",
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
      messageType: {
        label: "Jenis pesan",
        description: "Hitung semua pesan yang terkirim atau hanya satu jenis",
      },
      result: { label: "Pesan terkirim", description: "Deret waktu hasil" },
      meta: { label: "Metadata", description: "Metadata eksekusi node" },
    },
    success: {
      title: "Pesan terkirim dihitung",
      description: "Deret waktu pesan terkirim tersedia",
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
