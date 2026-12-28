import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Manajemen tugas",

  errors: {
    cronTaskNotFound: "Tugas cron tidak ditemukan",
    repositoryInternalError: "Terjadi kesalahan internal",
    fetchCronTaskHistoryDetail:
      "Gagal memuat riwayat untuk tugas {{taskId}} (batas {{limit}}): {{error}}",
    fetchCronTaskHistoryAllDetail:
      "Gagal memuat riwayat tugas (batas {{limit}}): {{error}}",
  },

  enums: {
    taskScope: {
      enabled: "Hanya tugas aktif",
      all: "Semua tugas, termasuk yang tersembunyi dan nonaktif",
    },
  },

  get: {
    tags: {
      tasks: "Tugas",
      monitoring: "Pemantauan",
    },
    title: "Riwayat eksekusi tugas",
    titleShort: "Riwayat tugas",
    description: "Lihat catatan riwayat eksekusi untuk tugas cron",
    fields: {
      taskScope: {
        label: "Cakupan tugas",
        description: "Samakan dengan cakupan laporan kesehatan tugas.",
      },
      taskId: {
        label: "ID tugas",
        description: "Filter berdasarkan ID tugas tertentu",
        placeholder: "Masukkan ID tugas",
      },
      taskName: {
        label: "Nama tugas",
        description: "Filter berdasarkan nama tugas (cocok sebagian)",
        placeholder: "Masukkan nama tugas",
      },
      status: {
        label: "Status eksekusi",
        description: "Filter berdasarkan status eksekusi",
        placeholder: "Pilih status",
        options: {
          PENDING: "Menunggu",
          SCHEDULED: "Terjadwal",
          RUNNING: "Berjalan",
          COMPLETED: "Selesai",
          FAILED: "Gagal",
          ERROR: "Galat",
          TIMEOUT: "Batas waktu habis",
          SKIPPED: "Dilewati",
          CANCELLED: "Dibatalkan",
          STOPPED: "Dihentikan",
          BLOCKED: "Diblokir",
        },
      },
      priority: {
        label: "Prioritas tugas",
        description: "Filter berdasarkan tingkat prioritas tugas",
        placeholder: "Pilih prioritas",
        options: {
          LOW: "Rendah",
          MEDIUM: "Sedang",
          HIGH: "Tinggi",
          CRITICAL: "Kritis",
        },
      },
      startDate: {
        label: "Tanggal mulai",
        description: "Filter eksekusi setelah tanggal ini",
      },
      endDate: {
        label: "Tanggal akhir",
        description: "Filter eksekusi sebelum tanggal ini",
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
      title: "Respons riwayat tugas",
      description: "Data riwayat eksekusi untuk tugas cron",
      executions: {
        title: "Catatan eksekusi",
      },
      totalCount: {
        title: "Total jumlah",
      },
      hasMore: {
        title: "Masih ada hasil lain",
      },
      statusCounts: {
        title: "Jumlah per status",
      },
      summary: {
        title: "Ringkasan eksekusi",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan yang diberikan tidak valid",
      },
      internal: {
        title: "Kesalahan server internal",
        description: "Gagal mengambil riwayat tugas",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Anda tidak memiliki izin untuk melihat riwayat tugas",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tugas atau catatan eksekusi tidak ditemukan",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan saat memuat riwayat tugas",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ke riwayat tugas dilarang",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan server internal",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      unsavedChanges: {
        titleChanges: "Perubahan belum disimpan",
        title: "Perubahan belum disimpan",
        description: "Anda memiliki perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
    },
    success: {
      title: "Riwayat dimuat",
      description: "Riwayat eksekusi tugas berhasil diambil",
    },
    log: {
      fetchSuccess: "Berhasil mengambil {{count}} catatan eksekusi",
      fetchError: "Gagal mengambil riwayat eksekusi tugas",
    },
    request: {
      title: "Parameter permintaan",
      description: "Filter riwayat eksekusi tugas",
    },
    unknownTask: "Tugas tidak dikenal",
  },
  widget: {
    nothingNew: "Tidak ada yang baru, tidak ada biaya",
    standby: "Dijalankan server cadangan",
    runDetails: "Detail eksekusi",
    runId: "ID eksekusi",
    emptyFiltered:
      "Tidak ada eksekusi yang cocok dengan tampilan ini. Sesuaikan tugas, status, prioritas, atau tanggal.",
    emptyUnfiltered: "Eksekusi tugas muncul di sini setelah dijalankan.",
    title: "Riwayat eksekusi tugas",
    loading: "Memuat riwayat...",
    header: {
      tasks: "Tugas",
      stats: "Statistik",
      pulse: "Pulse",
      refresh: "Muat ulang",
    },
    summary: {
      total: "Eksekusi cocok",
      successful: "Berhasil",
      failed: "Gagal",
      successRate: "Tingkat keberhasilan",
      avgDuration: "Durasi rata-rata",
    },
    search: {
      placeholder: "Cari tugas...",
    },
    filter: {
      clearTaskScope: "Hapus cakupan tugas",
      clear: "Hapus filter",
      allTasks: "Semua tugas",
      allPriorities: "Semua prioritas",
      taskHistory: "Riwayat untuk tugas ini",
      all: "Semua",
      running: "Berjalan",
      completed: "Selesai",
      failed: "Gagal",
      timeout: "Batas waktu habis",
      cancelled: "Dibatalkan",
    },
    col: {
      taskName: "Nama tugas",
      status: "Status",
      duration: "Durasi",
      started: "Dimulai",
      completed: "Selesai",
      environment: "Lingkungan",
      error: "Galat",
    },
    empty: "Belum ada riwayat eksekusi",
    result: "Hasil",
    error: {
      collapse: "Tutup galat",
      label: "Galat",
    },
    pagination: {
      info: "Halaman {{page}} dari {{totalPages}} (total {{total}})",
      prev: "Sebelumnya",
      next: "Berikutnya",
    },
  },
};
