import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Impor data",
  tags: {
    leads: "Prospek",
    management: "Pengelolaan",
  },

  post: {
    title: "Hentikan tugas impor",
    titleShort: "Hentikan impor",
    description: "Hentikan tugas impor yang sedang berjalan",
    jobId: {
      label: "ID tugas",
      description: "ID unik tugas impor yang akan dihentikan",
    },
    form: {
      title: "Hentikan tugas impor",
      description: "Hentikan tugas impor yang sedang berjalan",
    },
    response: {
      title: "Hasil penghentian",
      description: "Hasil penghentian tugas impor",
      success: {
        content: "Status keberhasilan",
      },
      message: {
        content: "Pesan hasil penghentian",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "ID tugas tidak valid",
      },
      unauthorized: {
        title: "Perlu autentikasi",
        description: "Masuk untuk menghentikan tugas",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk menghentikan tugas ini",
      },
      notFound: {
        title: "Tugas tidak ditemukan",
        description: "Tidak ada tugas impor dengan ID tersebut",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan saat menghentikan tugas",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Gagal terhubung ke server",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Tugas tidak bisa dihentikan",
        description: "Hanya tugas yang sedang berjalan yang bisa dihentikan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Tugas impor sudah dihentikan",
    },
  },
  widget: {
    title: "Hentikan tugas impor",
    successMessage: "Tugas sudah dihentikan",
  },
};
