import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Impor data",
  tags: {
    leads: "Prospek",
    management: "Pengelolaan",
  },

  post: {
    title: "Ulangi tugas impor",
    titleShort: "Ulangi impor",
    description: "Jalankan kembali tugas impor yang gagal",
    jobId: {
      label: "ID tugas",
      description: "ID unik tugas impor yang akan dijalankan kembali",
    },
    form: {
      title: "Ulangi tugas impor",
      description: "Coba lagi tugas impor yang gagal",
    },
    response: {
      title: "Hasil percobaan ulang",
      description: "Hasil menjalankan ulang tugas impor",
      success: {
        content: "Status keberhasilan",
      },
      message: {
        content: "Pesan hasil percobaan ulang",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "ID tugas tidak valid",
      },
      unauthorized: {
        title: "Perlu autentikasi",
        description: "Masuk untuk mengulangi tugas",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk mengulangi tugas ini",
      },
      notFound: {
        title: "Tugas tidak ditemukan",
        description: "Tidak ada tugas impor dengan ID tersebut",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan saat mengulangi tugas",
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
        title: "Tugas tidak bisa diulangi",
        description: "Tugas yang masih berjalan tidak bisa diulangi",
      },
    },
    success: {
      title: "Berhasil",
      description: "Tugas impor berhasil dijalankan kembali",
    },
  },
  widget: {
    title: "Ulangi tugas impor",
    successMessage: "Percobaan ulang sudah dimulai",
  },
};
