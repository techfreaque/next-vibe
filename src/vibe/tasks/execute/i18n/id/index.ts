import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Jalankan tugas",
  tags: {
    execute: "Jalankan",
  },
  errors: {
    executeTask: "Gagal menjalankan tugas",
    forbidden: "Anda tidak punya izin untuk menjalankan tugas ini",
    alreadyRunning: "Tugas sedang berjalan",
    notFound: "Tugas {{taskId}} tidak ditemukan",
  },
  post: {
    title: "Jalankan tugas",
    titleShort: "Jalankan tugas",
    description: "Jalankan satu tugas berdasarkan ID dan tunggu hasilnya",
    container: {
      title: "Pelaksanaan tugas",
      description: "Jalankan tugas tertentu dan tunggu hasilnya",
    },
    fields: {
      taskId: {
        label: "Kunci tugas",
        description: "ID tugas yang akan dijalankan",
      },
      success: {
        title: "Berhasil",
      },
      message: {
        title: "Pesan",
      },
    },
    response: {
      taskId: "ID tugas",
      taskName: "Nama tugas",
      executedAt: "Dijalankan pada",
      duration: "Durasi (ms)",
      status: "Status",
      output: "Keluaran",
    },
    errors: {
      unauthorized: {
        title: "Perlu autentikasi",
        description: "Autentikasi diperlukan",
      },
      internal: {
        title: "Kesalahan internal",
        description: "Terjadi kesalahan internal pada server",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk menjalankan tugas ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tugas tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Tugas sedang berjalan",
      },
      unsaved: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
    },
    submitButton: {
      label: "Jalankan tugas",
      loadingText: "Menjalankan…",
    },
    success: {
      title: "Berhasil",
      description: "Tugas berhasil dijalankan",
    },
  },
};
