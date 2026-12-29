import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  priority: {
    critical: "Kritis",
    high: "Tinggi",
    medium: "Sedang",
    low: "Rendah",
    background: "Latar belakang",
  },
  taskCategory: {
    development: "Pengembangan",
    build: "Build",
    watch: "Pemantauan berkas",
    generator: "Generator",
    test: "Pengujian",
    maintenance: "Pemeliharaan",
    database: "Basis data",
    system: "Sistem",
    monitoring: "Pemantauan",
    leadManagement: "Manajemen prospek",
  },
  hiddenFilter: {
    visible: "Terlihat",
    hidden: "Tersembunyi",
    all: "Semua",
  },
  category: "Endpoint API",
  tags: {
    tasks: "Tugas",
    cron: "Cron",
    scheduling: "Penjadwalan",
    queue: "Antrean",
  },
  errors: {
    fetchQueue: "Gagal mengambil antrean tugas",
  },
  get: {
    title: "Antrean tugas",
    titleShort: "Antrean tugas",
    description:
      "Lihat antrean eksekusi tugas berikutnya yang diurutkan menurut waktu jalan terdekat",
    fields: {
      priority: {
        label: "Prioritas",
        description: "Filter berdasarkan prioritas tugas",
        placeholder: "Pilih prioritas...",
      },
      category: {
        label: "Kategori",
        description: "Filter berdasarkan kategori tugas",
        placeholder: "Pilih kategori...",
      },
      hidden: {
        label: "Visibilitas",
        description:
          "Sertakan tugas tersembunyi (bawaan: semua tugas termasuk yang tersembunyi)",
        placeholder: "Semua tugas",
      },
      search: {
        label: "Cari",
        description: "Filter tugas berdasarkan nama, rute, atau kategori",
        placeholder: "Cari di antrean...",
      },
      limit: {
        label: "Batas",
        description: "Jumlah maksimum tugas yang dikembalikan",
      },
      offset: {
        label: "Offset",
        description: "Jumlah tugas yang dilewati",
      },
    },
    response: {
      tasks: {
        title: "Tugas dalam antrean",
      },
      task: {
        title: "Tugas",
        description: "Informasi masing-masing tugas",
        id: "ID tugas",
        routeId: "ID rute",
        displayName: "Nama",
        taskDescription: "Deskripsi",
        schedule: "Jadwal",
        enabled: "Aktif",
        hidden: "Tersembunyi",
        priority: "Prioritas",
        status: "Status",
        category: "Kategori",
        version: "Versi",
        timezone: "Zona waktu",
        timeout: "Batas waktu (md)",
        retries: "Pengulangan",
        retryDelay: "Jeda ulang (md)",
        lastExecutedAt: "Terakhir dijalankan pada",
        lastExecutionStatus: "Status eksekusi terakhir",
        lastExecutionError: "Galat eksekusi terakhir",
        lastExecutionDuration: "Durasi eksekusi terakhir (md)",
        nextExecutionAt: "Eksekusi berikutnya pada",
        executionCount: "Jumlah eksekusi",
        consecutiveFailures: "Kegagalan beruntun",
        successCount: "Jumlah berhasil",
        errorCount: "Jumlah galat",
        averageExecutionTime: "Waktu eksekusi rata-rata (md)",
        createdAt: "Dibuat pada",
        updatedAt: "Diperbarui pada",
        userId: "ID pengguna",
        outputMode: "Mode output",
        owner: "Pemilik",
        shortId: "ID singkat",
        taskInput: "Input tugas",
        runOnce: "Jalankan sekali",
        notificationTargets: "Target notifikasi",
        targetInstance: "Instans target",
        tags: "Tag",
      },
      totalTasks: "Total tugas",
    },
    errors: {
      internal: {
        title: "Kesalahan server internal saat mengambil antrean",
        description: "Terjadi kesalahan tak terduga saat memuat antrean tugas",
      },
      unauthorized: {
        title: "Akses tidak sah ke antrean tugas",
        description: "Anda tidak memiliki izin untuk melihat antrean tugas",
      },
      validation: {
        title: "Parameter permintaan tidak valid",
        description: "Parameter permintaan yang diberikan tidak valid",
      },
      forbidden: {
        title: "Akses dilarang",
        description: "Akses ke sumber ini dilarang",
      },
      notFound: {
        title: "Antrean tidak ditemukan",
        description: "Tidak ada tugas ditemukan di dalam antrean",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan saat mengambil antrean",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      unsaved: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan belum disimpan yang perlu ditangani",
      },
      conflict: {
        title: "Kesalahan konflik",
        description: "Terjadi konflik saat memproses permintaan",
      },
    },
    success: {
      retrieved: {
        title: "Antrean berhasil dimuat",
        description: "Antrean tugas berhasil diambil",
      },
    },
  },
  widget: {
    title: "Antrean tugas",
    loading: "Memuat antrean...",
    header: {
      tasks: "Semua tugas",
      history: "Riwayat",
      stats: "Statistik",
      create: "Tugas baru",
      refresh: "Muat ulang",
    },
    filter: {
      visible: "Terlihat",
      hiddenOnly: "Tersembunyi",
      allTasks: "Semua tugas",
      allPriorities: "Semua prioritas",
      allCategories: "Semua kategori",
    },
    search: {
      placeholder: "Cari di antrean...",
    },
    queue: {
      manual: "Hanya manual",
      created: "Dibuat {{age}}",
      late: "Terlambat {{duration}}",
      average: "Rata-rata {{duration}}",
      nextRun: "Jadwal berikut",
      lastRun: "Jalan terakhir",
      never: "Belum pernah",
      notScheduled: "Tidak terjadwal",
      hiddenBadge: "Tersembunyi",
      owner: {
        system: "Sistem",
        user: "Pengguna",
      },
    },
    action: {
      view: "Lihat detail",
      history: "Lihat riwayat",
      edit: "Edit tugas",
      run: "Jalankan sekarang",
    },
    bulk: {
      confirmDisable:
        "Tugas ini akan keluar dari antrean dan berhenti berjalan sesuai jadwal. Anda dapat mengaktifkannya lagi di Semua Tugas.",
      confirmRun:
        "Tugas ini akan langsung berjalan. Lihat hasilnya di Riwayat.",
      selected: "{count} dipilih",
      selectAll: "Pilih halaman ini",
      selectTask: "Pilih {{name}}",
      clearSelection: "Hapus pilihan",
      enable: "Aktifkan",
      disable: "Nonaktifkan",
      runNow: "Jalankan sekarang",
      delete: "Hapus",
      confirmDeleteTitle: "Hapus tugas?",
      confirmDelete:
        "Menghapus tugas ini juga menghapus riwayat eksekusinya. Tindakan ini tidak dapat dibatalkan.",
      cancel: "Batal",
      success: "{{succeeded}} berhasil, {{failed}} gagal",
    },
    empty: {
      noTasks: "Antrean kosong",
      noTasksDesc:
        "Tugas aktif muncul di sini, termasuk tugas yang dijalankan secara manual.",
      noMatches: "Tidak ada tugas yang cocok dengan filter Anda",
      noMatchesDesc: "Coba ubah kata pencarian atau kriteria filter",
      clearFilters: "Hapus filter",
    },
  },
};
