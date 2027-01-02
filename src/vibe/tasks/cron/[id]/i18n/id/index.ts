import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Sistem",
  tags: {
    cron: "Cron",
    scheduling: "Penjadwalan",
  },
  get: {
    title: "Ambil tugas cron",
    titleShort: "Tugas cron",
    description: "Ambil satu tugas cron berdasarkan ID",
    container: {
      title: "Detail tugas cron",
      description: "Lihat detail tugas cron tertentu",
    },
    fields: {
      id: {
        label: "ID tugas",
        description: "Pengenal unik tugas",
      },
    },
    response: {
      task: {
        title: "Tugas",
        id: "ID tugas",
        shortId: "ID singkat",
        routeId: "ID rute",
        displayName: "Nama tampilan",
        taskDescription: "Deskripsi",
        version: "Versi",
        category: "Kategori",
        schedule: "Jadwal",
        timezone: "Zona waktu",
        enabled: "Aktif",
        hidden: "Tersembunyi",
        priority: "Prioritas",
        timeout: "Batas waktu (md)",
        retries: "Percobaan ulang",
        retryDelay: "Jeda coba ulang (md)",
        taskInput: "Input tugas",
        runOnce: "Jalankan sekali",
        outputMode: "Mode keluaran",
        notificationTargets: "Target notifikasi",
        lastExecutedAt: "Terakhir dijalankan",
        lastExecutionStatus: "Status eksekusi terakhir",
        lastExecutionError: "Galat eksekusi terakhir",
        lastExecutionDuration: "Durasi eksekusi terakhir (md)",
        nextExecutionAt: "Eksekusi berikutnya",
        executionCount: "Jumlah eksekusi",
        successCount: "Jumlah berhasil",
        errorCount: "Jumlah galat",
        averageExecutionTime: "Rata-rata waktu eksekusi (md)",
        consecutiveFailures: "Kegagalan beruntun",
        targetInstance: "Instans target",
        tags: "Tag",
        owner: "Pemilik",
        createdAt: "Dibuat pada",
        updatedAt: "Diperbarui pada",
      },
    },
    errors: {
      validation: {
        title: "Galat validasi",
        description: "ID tugas yang diberikan tidak valid",
      },
      unauthorized: {
        title: "Tidak diizinkan",
        description: "Anda tidak memiliki izin untuk melihat tugas ini",
      },
      notFound: {
        title: "Tugas tidak ditemukan",
        description: "Tugas yang diminta tidak ditemukan",
      },
      internal: {
        title: "Galat internal server",
        description: "Terjadi kesalahan saat mengambil tugas",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk mengakses tugas ini",
      },
      network: {
        title: "Galat jaringan",
        description: "Terjadi gangguan jaringan",
      },
      unknown: {
        title: "Galat tidak diketahui",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      unsaved: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum Anda simpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
    },
    success: {
      retrieved: {
        title: "Tugas berhasil diambil",
        description: "Detail tugas berhasil diambil",
      },
    },
  },
  put: {
    title: "Perbarui tugas cron",
    titleShort: "Perbarui tugas",
    description: "Perbarui tugas cron yang sudah ada",
    container: {
      title: "Perbarui tugas cron",
      description: "Ubah pengaturan tugas",
    },
    fields: {
      id: {
        label: "ID tugas",
        description: "Pengenal unik tugas",
      },
      displayName: {
        label: "Nama tampilan",
        description: "Label yang mudah dibaca untuk tugas ini",
        placeholder: "Masukkan nama tampilan",
      },
      outputMode: {
        label: "Mode keluaran",
        description: "Kapan notifikasi dikirim setelah eksekusi",
        placeholder: "Pilih mode keluaran",
      },
      description: {
        label: "Deskripsi",
        description: "Deskripsi tugas",
        placeholder: "Masukkan deskripsi tugas",
      },
      schedule: {
        label: "Jadwal",
        description:
          'Kapan dijalankan: baris cron dalam UTC atau kata Inggris: "every 2 weeks on sunday at 02:17", "every 3 months on last monday at 09:00 until 2027-12-31", "every 2 hours on monday-friday between 08:00 and 18:00". Tambahkan "in Europe/Vienna" untuk zona waktu',
        placeholder: "*/5 * * * *",
      },
      enabled: {
        label: "Aktif",
        description: "Apakah tugas ini aktif",
      },
      priority: {
        label: "Prioritas",
        description: "Tingkat prioritas tugas",
        placeholder: "Pilih prioritas",
      },
      category: {
        label: "Kategori",
        description: "Kategori tugas",
        placeholder: "Pilih kategori",
      },
      timeout: {
        label: "Batas waktu (md)",
        description:
          "Waktu eksekusi maksimum dalam milidetik (mis. 300000 = 5 menit)",
        placeholder: "300000",
      },
      retries: {
        label: "Percobaan ulang",
        description: "Jumlah percobaan ulang saat gagal",
        placeholder: "3",
      },
      retryAttempts: {
        label: "Jumlah percobaan ulang",
        description: "Jumlah percobaan ulang saat gagal",
      },
      retryDelay: {
        label: "Jeda coba ulang (md)",
        description:
          "Jeda antar percobaan ulang dalam milidetik (mis. 5000 = 5 detik)",
        placeholder: "5000",
      },
      taskInput: {
        label: "Input tugas",
        description: "Data input JSON untuk tugas",
        invalidJson:
          "JSON tidak valid. Periksa tanda kutip, koma, dan tanda kurung.",
        notObject:
          'Input tugas harus berupa objek JSON, misalnya { "key": "value" }.',
      },
      hidden: {
        label: "Tersembunyi",
        description:
          "Sembunyikan tugas ini dari prompt sistem AI dan daftar tugas bawaan",
      },
      runOnce: {
        label: "Jalankan sekali",
        description: "Jalankan tugas ini satu kali saja lalu nonaktifkan",
      },
      targetInstance: {
        label: "Instans target",
        description:
          "ID instans tempat tugas ini berjalan. Biarkan kosong untuk berjalan hanya di instans host.",
        placeholder: "mis. hermes, thea-prod",
      },
      lastExecutionStatus: {
        label: "Status eksekusi",
        description:
          "Timpa status eksekusi terakhir. Gunakan untuk mereset tugas yang macet di status 'running'.",
        placeholder: "Pilih status",
      },
    },
    response: {
      task: {
        title: "Tugas diperbarui",
        id: "ID tugas",
        shortId: "ID singkat",
        routeId: "ID rute",
        displayName: "Nama tampilan",
        taskDescription: "Deskripsi",
        version: "Versi",
        category: "Kategori",
        schedule: "Jadwal",
        timezone: "Zona waktu",
        enabled: "Aktif",
        hidden: "Tersembunyi",
        priority: "Prioritas",
        timeout: "Batas waktu (md)",
        retries: "Percobaan ulang",
        retryDelay: "Jeda coba ulang (md)",
        taskInput: "Input tugas",
        runOnce: "Jalankan sekali",
        outputMode: "Mode keluaran",
        notificationTargets: "Target notifikasi",
        lastExecutedAt: "Terakhir dijalankan",
        lastExecutionStatus: "Status eksekusi terakhir",
        lastExecutionError: "Galat eksekusi terakhir",
        lastExecutionDuration: "Durasi eksekusi terakhir (md)",
        nextExecutionAt: "Eksekusi berikutnya",
        executionCount: "Jumlah eksekusi",
        successCount: "Jumlah berhasil",
        errorCount: "Jumlah galat",
        averageExecutionTime: "Rata-rata waktu eksekusi (md)",
        consecutiveFailures: "Kegagalan beruntun",
        targetInstance: "Instans target",
        tags: "Tag",
        owner: "Pemilik",
        createdAt: "Dibuat pada",
        updatedAt: "Diperbarui pada",
      },
      success: {
        title: "Berhasil",
      },
    },
    errors: {
      validation: {
        title: "Galat validasi",
        description: "Data yang diberikan tidak valid",
      },
      unauthorized: {
        title: "Tidak diizinkan",
        description: "Anda tidak memiliki izin untuk memperbarui tugas ini",
      },
      notFound: {
        title: "Tugas tidak ditemukan",
        description: "Tugas yang akan diperbarui tidak ditemukan",
      },
      internal: {
        title: "Galat internal server",
        description: "Terjadi kesalahan saat memperbarui tugas",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk memperbarui tugas ini",
      },
      network: {
        title: "Galat jaringan",
        description: "Terjadi gangguan jaringan",
      },
      unknown: {
        title: "Galat tidak diketahui",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      unsaved: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum Anda simpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat memperbarui tugas",
      },
    },
    submitButton: {
      label: "Simpan tugas",
      loadingText: "Menyimpan...",
    },
    success: {
      updated: {
        title: "Tugas diperbarui",
        description: "Tugas berhasil diperbarui",
      },
    },
  },
  delete: {
    title: "Hapus tugas cron",
    titleShort: "Hapus tugas",
    description: "Hapus tugas cron",
    container: {
      title: "Hapus tugas cron",
      description: "Hapus tugas dari sistem",
    },
    fields: {
      id: {
        label: "Kunci tugas",
        description: "Pengenal unik tugas yang akan dihapus",
      },
    },
    response: {
      success: {
        title: "Berhasil",
      },
      message: {
        title: "Pesan",
      },
    },
    errors: {
      validation: {
        title: "Galat validasi",
        description: "ID tugas yang diberikan tidak valid",
      },
      unauthorized: {
        title: "Tidak diizinkan",
        description: "Anda tidak memiliki izin untuk menghapus tugas ini",
      },
      notFound: {
        title: "Tugas tidak ditemukan",
        description: "Tugas yang akan dihapus tidak ditemukan",
      },
      internal: {
        title: "Galat internal server",
        description: "Terjadi kesalahan saat menghapus tugas",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk menghapus tugas ini",
      },
      network: {
        title: "Galat jaringan",
        description: "Terjadi gangguan jaringan",
      },
      unknown: {
        title: "Galat tidak diketahui",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      unsaved: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum Anda simpan",
      },
      conflict: {
        title: "Konflik",
        description: "Tugas tidak dapat dihapus karena terjadi konflik",
      },
    },
    success: {
      deleted: {
        title: "Tugas dihapus",
        description: "Tugas berhasil dihapus",
      },
    },
  },
  priority: {
    critical: "Kritis",
    high: "Tinggi",
    medium: "Sedang",
    low: "Rendah",
    background: "Cron",
  },
  status: {
    pending: "Menunggu",
    running: "Berjalan",
    completed: "Selesai",
    failed: "Gagal",
    timeout: "Waktu habis",
    cancelled: "Dibatalkan",
    skipped: "Dilewati",
    blocked: "Terblokir",
    scheduled: "Terjadwal",
    stopped: "Dihentikan",
    error: "Galat",
  },
  taskCategory: {
    development: "Pengembangan",
    build: "Build",
    watch: "Pantau",
    generator: "Generator",
    test: "Pengujian",
    maintenance: "Pemeliharaan",
    database: "Basis data",
    system: "Sistem",
    monitoring: "Pemantauan",
    leadManagement: "Manajemen prospek",
  },
  enabledFilter: {
    all: "Semua",
    enabled: "Aktif",
    disabled: "Nonaktif",
  },
  hiddenFilter: {
    visible: "Tampil",
    hidden: "Tersembunyi",
    all: "Semua",
  },
  outputMode: {
    storeOnly: "Simpan saja",
    notifyOnFailure: "Beri tahu saat gagal",
    notifyAlways: "Selalu beri tahu",
  },
  widget: {
    notFound: "Tugas tidak ditemukan",
    never: "Belum pernah",
    history: "Riwayat",
    edit: "Edit",
    delete: "Hapus",
    enabled: "Aktif",
    disabled: "Nonaktif",
    identity: "Identitas",
    id: "ID tugas",
    routeId: "ID rute",
    displayName: "Nama tampilan",
    version: "Versi",
    category: "Kategori",
    priority: "Prioritas",
    annualSchedule: "Setiap tahun pada {{date}} pukul {{time}}",
    schedule: "Jadwal",
    timezone: "Zona waktu",
    createdAt: "Dibuat",
    updatedAt: "Diperbarui",
    owner: "Pemilik",
    ownerSystem: "Sistem",
    ownerUser: "Pengguna",
    outputMode: "Mode keluaran",
    outputModes: {
      storeOnly: "Simpan saja",
      notifyOnFailure: "Beri tahu saat gagal",
      notifyAlways: "Selalu beri tahu",
    },
    stats: {
      totalExecutions: "Total eksekusi",
      successful: "Berhasil",
      errors: "Galat",
      successRate: "Tingkat keberhasilan",
    },
    timingSection: "Waktu",
    timing: {
      avgDuration: "Durasi rata-rata",
      lastDuration: "Durasi terakhir",
      lastRun: "Jalan terakhir",
      nextRun: "Jalan berikutnya",
      timeout: "Batas waktu",
      retries: "Percobaan ulang",
      retryDelay: "Jeda coba ulang",
    },
    lastExecutionError: "Galat terakhir",
    schedulePaused: "Jadwal dijeda",
    runManually: "Jalankan manual",
    run: "Jalankan sekarang",
    runSuccess: "Tugas berhasil dijalankan",
    running: "Menjalankan...",
    refreshing: "Memuat ulang tugas…",
    refreshSucceeded: "Tugas dimuat ulang.",
    refreshFailed: "Gagal memuat ulang. Coba lagi.",
    refresh: "Muat ulang",
    taskInput: {
      title: "Input tugas",
      loading: "Memuat definisi endpoint...",
      notFound: "Definisi endpoint untuk tugas ini tidak ditemukan",
      empty: "Tidak ada parameter input yang diatur",
      editTitle: "Parameter input tugas",
      editDescription: "Atur parameter input untuk endpoint tugas ini",
    },
  },
};
