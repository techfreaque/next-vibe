import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "SSH",

  errors: {
    localModeOnly: {
      title: "Hanya mode lokal",
    },
    cannotDeleteCurrentUser:
      "Tidak dapat menghapus pengguna proses yang sedang berjalan",
    cannotDeleteSystemUser:
      "Tidak dapat menghapus pengguna sistem (uid < 1000)",
    userNotFound: "Pengguna tidak ditemukan",
  },

  delete: {
    review: "Tinjau akun lokal di direktori pengguna Linux.",
    title: "Hapus pengguna Linux",
    titleShort: "Hapus pengguna",
    description: "Hapus akun pengguna OS dari host",
    fields: {
      removeHome: {
        label: "Hapus direktori home",
        description: "Hapus juga direktori home pengguna",
        placeholder: "",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter tidak valid",
      },
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Diperlukan akses admin",
      },
      forbidden: {
        title: "Akses ditolak",
        description:
          "Tidak dapat menghapus pengguna sistem atau pengguna proses saat ini",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal menghapus pengguna",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Pengguna tidak ditemukan",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: { title: "Perubahan belum disimpan" },
      conflict: {
        title: "Konflik",
        description: "Pengguna tidak dapat dihapus",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      timeout: {
        title: "Waktu habis",
        description: "Permintaan melampaui batas waktu",
      },
    },
    response: {
      ok: { title: "OK" },
    },
    success: {
      title: "Pengguna dihapus",
      description: "Akun pengguna OS berhasil dihapus",
    },
  },
};
