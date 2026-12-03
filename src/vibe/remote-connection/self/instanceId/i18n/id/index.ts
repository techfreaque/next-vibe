import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Akun",
  tags: {
    remoteConnection: "Koneksi jarak jauh",
  },
  get: {
    title: "ID instans ini",
    titleShort: "ID instans",
    description: "Baca ID instans Anda di perangkat ini",
    instanceId: {
      label: "ID instans",
      description: "Pengenal instans ini",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Gagal terhubung ke server",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk membaca ID instans ini",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk membaca ID instans ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Identitas instans tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal membaca ID instans",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
    },
    success: {
      title: "ID instans",
      description: "ID instans ini berhasil ditemukan",
    },
  },
};
