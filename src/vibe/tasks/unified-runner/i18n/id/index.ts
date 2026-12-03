import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Manajemen tugas",

  description: "Menjalankan tugas latar belakang dan mengelola tugas sampingan",
  common: {
    taskName: "Nama tugas",
    taskNamesDescription: "Nama tugas untuk disaring",
    detailed: "Rinci",
    detailedDescription: "Sertakan informasi rinci",
    active: "Aktif",
    total: "Total",
    uptime: "Waktu aktif",
    id: "ID",
    status: "Status",
    lastRun: "Eksekusi terakhir",
    nextRun: "Eksekusi berikutnya",
    schedule: "Jadwal",
  },
  post: {
    title: "Pelaksana tugas terpadu",
    titleShort: "Pelaksana tugas",
    description:
      "Kelola pelaksana tugas terpadu untuk tugas latar belakang dan tugas sampingan",
    container: {
      title: "Manajemen pelaksana tugas terpadu",
      description:
        "Kendalikan pelaksana tugas terpadu yang mengelola tugas latar belakang sekaligus tugas sampingan",
    },
    fields: {
      action: {
        label: "Tindakan",
        description: "Tindakan yang dijalankan pada pelaksana tugas",
        options: {
          start: "Mulai pelaksana",
          stop: "Hentikan pelaksana",
          status: "Cek status",
          restart: "Mulai ulang pelaksana",
        },
      },
      taskFilter: {
        label: "Filter tugas",
        description: "Saring tugas berdasarkan jenisnya",
        options: {
          all: "Semua tugas",
          cron: "Hanya tugas cron",
          side: "Hanya tugas sampingan",
        },
      },
      dryRun: {
        label: "Uji coba",
        description: "Jalankan uji coba tanpa menerapkan perubahan sebenarnya",
      },
    },
    response: {
      success: "Operasi berhasil",
      actionResult: "Hasil tindakan",
      message: "Pesan respons",
      timestamp: "Stempel waktu",
    },
    reasons: {
      previousInstanceRunning: "Instans sebelumnya masih berjalan",
    },
    messages: {
      taskSkipped: "Tugas dilewati",
      taskCompleted: "Tugas selesai dengan baik",
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      internal: {
        title: "Kesalahan internal",
        description: "Terjadi kesalahan internal server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
      unsaved: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan",
      },
      execution: {
        title: "Kesalahan eksekusi tugas",
        description: "Gagal menjalankan tugas",
      },
      taskAlreadyRunning: {
        title: "Tugas sedang berjalan",
        description: "Tugas yang dimaksud sedang berjalan",
      },
      sideTaskExecution: {
        title: "Kesalahan eksekusi tugas sampingan",
        description: "Gagal menjalankan tugas sampingan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Operasi selesai dengan baik",
    },
  },
};
