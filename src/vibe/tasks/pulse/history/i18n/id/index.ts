import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    historyFailed: "Putaran tugas gagal",
    historySuccessful: "Putaran tugas berhasil",
    historyTotal: "Semua pulsa",
  },
  category: "Manajemen tugas",

  tags: {
    pulse: "Pulse",
    monitoring: "Pemantauan",
  },

  errors: {
    fetchCronTaskHistory: "Gagal mengambil riwayat eksekusi pulse",
  },

  get: {
    title: "Riwayat eksekusi pulse",
    titleShort: "Riwayat pulse",
    description: "Lihat catatan siklus eksekusi pulse",
    fields: {
      startDate: {
        label: "Tanggal mulai",
        description: "Filter siklus pulse setelah tanggal ini",
      },
      endDate: {
        label: "Tanggal akhir",
        description: "Filter siklus pulse sebelum tanggal ini",
      },
      status: {
        label: "Status",
        description: "Filter berdasarkan status eksekusi",
        placeholder: "Semua status",
      },
      limit: {
        label: "Batas hasil",
        description: "Jumlah maksimum hasil yang dikembalikan",
        placeholder: "50",
      },
      offset: {
        label: "Offset hasil",
        description: "Jumlah hasil yang dilewati untuk paginasi",
        placeholder: "0",
      },
    },
    response: {
      executions: { title: "Eksekusi pulse" },
      totalCount: { title: "Total jumlah" },
      hasMore: { title: "Masih ada hasil lain" },
      summary: { title: "Ringkasan eksekusi" },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan yang diberikan tidak valid",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan saat mengambil riwayat pulse",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Anda tidak memiliki izin untuk melihat riwayat pulse",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ke riwayat pulse ditolak",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Catatan eksekusi pulse tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
    },
    success: {
      title: "Riwayat dimuat",
      description: "Riwayat eksekusi pulse berhasil diambil",
    },
  },
  pulse: {
    execution: {
      success: "Berhasil",
      failure: "Gagal",
      timeout: "Batas waktu habis",
      cancelled: "Dibatalkan",
      pending: "Menunggu",
    },
  },
  widget: {
    taskNameUnavailable: "Nama tugas tidak tersedia",
    title: "Riwayat pulse",
    empty: "Tidak ada eksekusi pulse ditemukan",
    details: "Detail",
    discovered: "{{count}} ditemukan",
    due: "{{count}} jatuh tempo",
    succeeded: "{{count}} berhasil",
    failed: "{{count}} gagal",
    tasksExecuted: "Dijalankan",
    tasksSucceeded: "Berhasil",
    tasksFailed: "Gagal",
    tasksSkipped: "Dilewati",
    header: {
      cronHistory: "Riwayat cron",
      stats: "Statistik",
      refresh: "Muat ulang",
    },
    summary: {
      total: "Total",
      successful: "Berhasil",
      failed: "Gagal",
      successRate: "Tingkat keberhasilan",
      avgDuration: "Durasi rata-rata",
    },
    filter: {
      all: "Semua",
      success: "Berhasil",
      failure: "Gagal",
      timeout: "Batas waktu habis",
    },
    pagination: {
      info: "Halaman {{page}} dari {{totalPages}} (total {{total}})",
      prev: "Sebelumnya",
      next: "Berikutnya",
    },
  },
};
