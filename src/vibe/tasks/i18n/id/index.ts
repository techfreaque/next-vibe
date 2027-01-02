import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Manajemen tugas",
  tags: {
    tasks: "Tugas",
  },
  type: {
    cron: "Tugas cron",
    side: "Tugas sampingan",
    task_runner: "Task runner",
  },
  priority: {
    critical: "Kritis",
    high: "Tinggi",
    medium: "Sedang",
    low: "Rendah",
    background: "Latar belakang",
    filter: {
      all: "Semua prioritas",
      highAndAbove: "Tinggi ke atas",
      mediumAndAbove: "Sedang ke atas",
    },
  },
  status: {
    pending: "Tertunda",
    running: "Berjalan",
    completed: "Selesai",
    failed: "Gagal",
    timeout: "Timeout",
    cancelled: "Dibatalkan",
    skipped: "Dilewati",
    blocked: "Diblokir",
    scheduled: "Terjadwal",
    stopped: "Dihentikan",
    error: "Error",
    filter: {
      all: "Semua status",
      active: "Aktif",
      error: "Status error",
    },
  },
  taskCategory: {
    development: "Pengembangan",
    build: "Build",
    watch: "Watch",
    generator: "Generator",
    test: "Pengujian",
    maintenance: "Pemeliharaan",
    database: "Database",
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
    visible: "Terlihat",
    hidden: "Tersembunyi",
    all: "Semua",
  },
  sort: {
    asc: "Naik",
    desc: "Turun",
  },
  pulse: {
    health: {
      healthy: "Sehat",
      warning: "Peringatan",
      critical: "Kritis",
      unknown: "Tidak diketahui",
    },
    execution: {
      success: "Berhasil",
      failure: "Gagal",
      timeout: "Timeout",
      cancelled: "Dibatalkan",
      pending: "Tertunda",
    },
  },
  cron: {
    frequency: {
      everyMinute: "setiap menit",
      everyHour: "setiap jam",
      everyDays: "setiap hari",
      hourly: "per jam",
    },
    days: {
      sunday: "Minggu",
      monday: "Senin",
      tuesday: "Selasa",
      wednesday: "Rabu",
      thursday: "Kamis",
      friday: "Jumat",
      saturday: "Sabtu",
    },
    common: {
      dailyAtMidnight: "setiap hari tengah malam",
      dailyAtNoon: "setiap hari tengah hari",
      weeklyOnSunday: "mingguan pada hari Minggu",
      monthlyOnFirst: "bulanan pada tanggal 1",
      everyFiveMinutes: "setiap 5 menit",
      everyThreeMinutes: "setiap 3 menit",
      everyOneMinutes: "setiap menit",
      everyTenMinutes: "setiap 10 menit",
      everyFifteenMinutes: "setiap 15 menit",
      everyThirtyMinutes: "setiap 30 menit",
    },
    patterns: {
      everyIntervalMinutes: "setiap {{interval}} menit",
      everyIntervalMinutesStarting:
        "setiap {{interval}} menit mulai menit ke-{{start}}",
      atMinutes: "pada menit {{minutes}}",
      fromMinuteToMinute: "dari menit {{from}} sampai {{to}}",
      atMinute: "pada menit ke-{{minute}}",
      everyIntervalHours: "setiap {{interval}} jam",
      everyIntervalHoursStarting: "setiap {{interval}} jam mulai jam {{start}}",
      atHours: "pada jam {{hours}}",
      fromHourToHour: "dari jam {{from}} sampai {{to}}",
      atHour: "pukul {{hour}}",
    },
    calendar: {
      onDays: "pada tanggal {{days}}",
      onDay: "pada tanggal {{day}}",
      inMonths: "pada bulan {{months}}",
      inMonth: "pada bulan {{month}}",
      onWeekdays: "pada hari {{days}}",
      fromWeekdayToWeekday: "dari {{start}} sampai {{end}}",
      onWeekday: "pada hari {{day}}",
    },
    repeat: {
      join: ", ",
      every: {
        minutes: {
          one: "setiap menit",
          few: "setiap {{count}} menit",
          other: "setiap {{count}} menit",
        },
        hours: {
          one: "setiap jam",
          few: "setiap {{count}} jam",
          other: "setiap {{count}} jam",
        },
        days: {
          one: "setiap hari",
          few: "setiap {{count}} hari",
          other: "setiap {{count}} hari",
        },
        weeks: {
          one: "setiap minggu",
          few: "setiap {{count}} minggu",
          other: "setiap {{count}} minggu",
        },
        months: {
          one: "setiap bulan",
          few: "setiap {{count}} bulan",
          other: "setiap {{count}} bulan",
        },
        years: {
          one: "setiap tahun",
          few: "setiap {{count}} tahun",
          other: "setiap {{count}} tahun",
        },
      },
      feminineWeekdays: "",
      nth: {
        first: "pertama",
        second: "kedua",
        third: "ketiga",
        fourth: "keempat",
        last: "terakhir",
      },
      nthFeminine: {
        first: "pertama",
        second: "kedua",
        third: "ketiga",
        fourth: "keempat",
        last: "terakhir",
      },
      mondayToFriday: "Senin sampai Jumat",
      onWeekdays: "{{days}}",
      onDay: "tanggal {{days}}",
      onDays: "tanggal {{days}}",
      onDate: "{{date}}",
      inMonth: "{{days}} ({{month}})",
      onLastDay: "hari terakhir bulan",
      onNth: "{{weekday}} {{nth}} bulan itu",
      at: "pukul {{times}}",
      between: "antara {{from}} dan {{to}}",
      from: "mulai {{date}}",
      until: "sampai {{date}}",
    },
    field: {
      units: {
        minutes: {
          every: "Setiap",
          one: "menit",
          few: "menit",
          other: "menit",
        },
        hours: { every: "Setiap", one: "jam", few: "jam", other: "jam" },
        days: { every: "Setiap", one: "hari", few: "hari", other: "hari" },
        weeks: {
          every: "Setiap",
          one: "minggu",
          few: "minggu",
          other: "minggu",
        },
        months: { every: "Setiap", one: "bulan", few: "bulan", other: "bulan" },
        years: { every: "Setiap", one: "tahun", few: "tahun", other: "tahun" },
      },
      onWeekday: "pada hari",
      onWeekdayFeminine: "pada hari",
      onMonthDay: "tanggal",
      onNth: "pada",
      onNthFeminine: "pada",
      at: "pukul",
      addTime: "Tambah waktu",
      removeTime: "Hapus waktu ini",
      severalDays: "Beberapa hari",
      lastDay: "hari terakhir",
      allDay: "Sepanjang hari",
      onlyBetween: "Hanya antara",
      and: "dan",
      nextRun: "Jalan berikutnya: {{time}}",
      nextRuns: "Jadwal berikutnya",
      ended: "Tidak ada jadwal lagi.",
      more: "Opsi lainnya",
      less: "Lebih sedikit opsi",
      starts: "Hari pertama",
      ends: "Hari terakhir",
      noEnd: "Tanpa akhir",
      openCron: "Ketik baris cron",
      closeCron: "Pilih saja",
      cronLine: "Baris cron",
      cronHint:
        "Menit, jam, tanggal, bulan, hari. Baris yang diketik memakai {{zone}}.",
      cronInvalid:
        "Ini bukan baris cron. Isinya lima kolom, misalnya 0 9 * * 1-5 untuk Senin sampai Jumat pukul 09:00 {{zone}}.",
      tooOften:
        "Terlalu sering: jarak antara dua jadwal minimal {{minutes}} menit. Tidak ada yang diubah.",
      minimum: "Paling sering sekali setiap {{minutes}} menit.",
      shortMonths:
        "Bulan tanpa tanggal {{day}} dilewati. Pilih “hari terakhir” agar jalan setiap bulan.",
    },
    timezone: "di {{timezone}}",
    time: {
      midnight: "tengah malam",
      noon: "tengah hari",
      hourAm: "{{hour}} AM",
      hourPm: "{{hour}} PM",
      hourMinuteAm: "{{hour}}:{{minute}} AM",
      hourMinutePm: "{{hour}}:{{minute}} PM",
    },
    weekdays: {
      sunday: "Minggu",
      monday: "Senin",
      tuesday: "Selasa",
      wednesday: "Rabu",
      thursday: "Kamis",
      friday: "Jumat",
      saturday: "Sabtu",
    },
    months: {
      january: "Januari",
      february: "Februari",
      march: "Maret",
      april: "April",
      may: "Mei",
      june: "Juni",
      july: "Juli",
      august: "Agustus",
      september: "September",
      october: "Oktober",
      november: "November",
      december: "Desember",
    },
  },
  errors: {
    // Cron Tasks errors
    fetchCronTasks: "Gagal mengambil tugas cron: {{error}}",
    createCronTask: "Gagal membuat tugas cron",
    updateCronTask: "Gagal memperbarui tugas cron",
    deleteCronTask: "Gagal menghapus tugas cron",
    fetchCronTaskHistory: "Gagal mengambil riwayat tugas cron",
    fetchCronTaskStats: "Gagal mengambil statistik tugas cron",
    fetchCronStatus: "Gagal mengambil status sistem cron",
    cronTaskNotFound: "Tugas cron tidak ditemukan",

    // Unified Runner errors
    startTaskRunner: "Gagal menjalankan task runner: {{error}}",
    stopTaskRunner: "Gagal menghentikan task runner",
    getTaskRunnerStatus:
      'Gagal mengambil status task runner: aksi tidak dikenal "{{action}}"',
    executeCronTask: "Gagal menjalankan tugas cron",

    // Pulse errors
    executePulse: "Gagal menjalankan Pulse",
    fetchPulseStatus: "Gagal mengambil status Pulse",
    pulseExecutionFailed: "Eksekusi Pulse gagal",
    pulseInternalError: "Terjadi kesalahan internal pada sistem Pulse",

    // Validation errors
    invalidTaskInput:
      "Input tugas tidak sesuai dengan skema permintaan endpoint",
    invalidSchedule:
      'Ini bukan jadwal. Tulis baris cron seperti "0 9 * * 1-5" atau "every 2 weeks on sunday at 02:17".',
    endpointNotFound: "Endpoint untuk ID rute tersebut tidak ditemukan",

    // Repository errors
    repositoryNotFound: "Data tidak ditemukan",
    repositoryNotFoundDetail: "Tidak ada tugas dengan ID {{taskId}}",
    repositoryInternalError: "Terjadi kesalahan internal",
    repositoryInternalErrorDetail: "Terjadi kesalahan internal: {{error}}",
    repositoryGetTaskForbidden:
      "Anda tidak memiliki izin untuk melihat tugas {{taskId}}",
    repositoryUpdateTaskForbidden:
      "Anda tidak memiliki izin untuk memperbarui tugas ini",
    repositoryUpdateTaskForbiddenDetail:
      "Anda tidak memiliki izin untuk memperbarui tugas {{taskId}}",
    repositoryDeleteTaskForbidden:
      "Anda tidak memiliki izin untuk menghapus tugas {{taskId}}",
  },
  common: {
    cronRepositoryTaskUpdateFailed:
      "Gagal memperbarui tugas cron {{taskId}}: {{error}}",
    cronRepositoryTaskDeleteFailed:
      "Gagal menghapus tugas cron {{taskId}}: {{error}}",
    cronRepositoryExecutionCreateFailed:
      "Gagal membuat eksekusi untuk tugas cron {{taskId}}: {{error}}",
    cronRepositoryExecutionUpdateFailed:
      "Gagal memperbarui eksekusi tugas cron",
    cronRepositoryExecutionsFetchFailed: "Gagal mengambil eksekusi tugas cron",
    cronRepositoryRecentExecutionsFetchFailed:
      "Gagal mengambil eksekusi tugas cron terbaru",
    cronRepositorySchedulesFetchFailed: "Gagal mengambil jadwal tugas cron",
    cronRepositoryScheduleUpdateFailed: "Gagal memperbarui jadwal tugas cron",
    cronRepositoryStatisticsFetchFailed: "Gagal mengambil statistik tugas cron",
  },
  outputMode: {
    storeOnly: "Simpan saja",
    notifyOnFailure: "Notifikasi saat gagal",
    notifyAlways: "Selalu beri notifikasi",
  },
  dbHealthCheck: {
    name: "Pemeriksaan kesehatan database",
    description: "Memeriksa kesehatan koneksi database setiap menit",
  },
  pulseRunner: {
    name: "pulse-runner",
    description:
      "Memanggil repositori Pulse setiap menit untuk memicu tugas terjadwal",
  },
  devWatcher: {
    name: "dev-file-watcher",
    description:
      "Memantau perubahan file dan memicu generator dalam mode pengembangan",
  },
  dbHealth: {
    tag: "Database",
    post: {
      title: "Pemeriksaan kesehatan sistem",
      titleShort: "Kesehatan DB",
      description: "Periksa kondisi database, memori, dan disk",
      container: {
        title: "Kesehatan sistem",
        description: "Konektivitas DB, penggunaan memori, dan penggunaan disk",
      },
      response: {
        healthy: "Sehat",
        status: "Status",
        dbResponseMs: "Respons DB (ms)",
        memoryUsedPct: "Memori terpakai (%)",
        heapUsedMb: "Heap terpakai (MB)",
        rssMb: "RSS (MB)",
        diskUsedPct: "Disk terpakai (%)",
        uptimeHours: "Uptime (jam)",
        warnings: "Peringatan",
      },
      errors: {
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses tidak diizinkan",
        },
        server: {
          title: "Kesalahan server",
          description: "Pemeriksaan kesehatan database gagal",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        validation: {
          title: "Kesalahan validasi",
          description: "Parameter permintaan tidak valid",
        },
        systemAlert: "Sistem {{status}}: {{warnings}}",
      },
      success: {
        title: "DB sehat",
        description: "Koneksi database dalam kondisi sehat",
      },
    },
  },
  completeTask: {
    post: {
      title: "Selesaikan tugas",
      titleShort: "Selesaikan tugas",
      description:
        "Tandai tugas latar belakang sebagai selesai. Dipanggil oleh agen coding saat pekerjaan asinkron tuntas, lalu framework membangunkan kembali stream AI yang menunggu bersama hasilnya.",
      fields: {
        taskId: {
          title: "ID tugas",
          description: "ID database tugas cron yang akan ditandai selesai.",
        },
        status: {
          title: "Status",
          description:
            "Status akhir: 'completed' untuk berhasil, 'failed' untuk gagal, 'cancelled' untuk dibatalkan.",
        },
        summary: {
          title: "Ringkasan",
          description:
            "Penjelasan singkat tentang apa yang diselesaikan atau alasan kegagalannya.",
        },
        output: {
          title: "Payload output",
          description:
            "Payload data terstruktur opsional (pasangan key-value) untuk dilampirkan ke hasil eksekusi.",
        },
        completed: {
          title: "Selesai",
          description: "Apakah tugas berhasil ditandai selesai.",
        },
        updatedAt: {
          title: "Diperbarui pada",
          description: "Waktu saat status tugas diperbarui.",
        },
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "ID tugas atau nilai status tidak valid",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan",
        },
        internal: {
          title: "Gagal menyelesaikan",
          description: "Gagal menandai tugas sebagai selesai",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses tidak diizinkan",
        },
        notFound: {
          title: "Tugas tidak ditemukan",
          description: "Tidak ada tugas dengan ID tersebut",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Gagal mengirim status selesai ke instance jarak jauh",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        unsaved: {
          title: "Perubahan belum disimpan",
          description: "Terdeteksi perubahan yang belum disimpan",
        },
        conflict: {
          title: "Konflik",
          description: "Status tugas tidak memungkinkan untuk diselesaikan",
        },
      },
      success: {
        title: "Tugas selesai",
        description:
          "Tugas ditandai selesai dan stream AI dilanjutkan dengan hasilnya",
      },
    },
  },
  waitForTask: {
    post: {
      title: "Tunggu tugas",
      titleShort: "Tunggu tugas",
      description:
        "Tunggu tugas latar belakang yang masih berjalan. Mengembalikan hasil langsung jika sudah selesai, atau menjeda stream AI hingga tugas selesai (mekanisme wakeUp).",
      fields: {
        taskId: {
          title: "ID tugas",
          description: "ID tugas yang ditunggu.",
        },
        status: {
          title: "Status",
          description: "Status tugas saat ini.",
        },
        result: {
          title: "Hasil",
          description: "Payload hasil tugas (tersedia saat selesai).",
        },
        waiting: {
          title: "Menunggu",
          description:
            "Bernilai true saat stream dijeda menunggu tugas selesai.",
        },
        originalToolName: {
          title: "Alat",
          description: "Alat asli yang dijalankan.",
        },
        originalArgs: {
          title: "Argumen",
          description: "Argumen input dari alat asli.",
        },
      },
      widget: {
        noToolName: "Nama alat tidak tersedia.",
        resolving: "Memuat alat...",
        unknownTool: "Alat tidak dikenal: {{toolName}}",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "taskId tidak valid",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan",
        },
        internal: {
          title: "Kesalahan internal",
          description: "Gagal mendaftarkan penunggu untuk tugas ini",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses tidak diizinkan",
        },
        notFound: {
          title: "Tugas tidak ditemukan",
          description: "Tidak ada tugas dengan ID tersebut",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Terjadi gangguan jaringan",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        unsaved: {
          title: "Perubahan belum disimpan",
          description: "Terdeteksi perubahan yang belum disimpan",
        },
        conflict: {
          title: "Konflik",
          description: "Terjadi konflik",
        },
      },
      success: {
        title: "Hasil tugas siap",
        description: "Tugas selesai atau penunggu berhasil didaftarkan",
      },
      status: {
        waiting: "Menunggu tugas...",
        complete: "Tugas selesai",
      },
    },
  },
  errorMonitor: {
    name: "error-monitor",
    description: "Memindai utas chat untuk pola error setiap 3 jam",
    tag: "Pemantauan",
    post: {
      title: "Pemantau error",
      description:
        "Pemantauan error yang mengutamakan privasi, memindai pola error pada pesan tanpa membaca isinya",
      container: {
        title: "Hasil pemindaian error",
        description: "Pola error teragregasi dari pesan chat",
      },
      response: {
        errorsFound: "Error ditemukan",
        threadsScanned: "Utas dipindai",
        scanWindowFrom: "Awal rentang pemindaian",
        scanWindowTo: "Akhir rentang pemindaian",
        patternType: "Jenis error",
        patternCount: "Jumlah",
        patternThreadIds: "ID utas",
        patternModel: "Model",
        patternTool: "Alat",
        patternFirstSeen: "Pertama terlihat",
        patternLastSeen: "Terakhir terlihat",
      },
      errors: {
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses tidak diizinkan",
        },
        server: {
          title: "Kesalahan server",
          description: "Pemindaian error gagal",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        validation: {
          title: "Kesalahan validasi",
          description: "Parameter permintaan tidak valid",
        },
      },
      success: {
        title: "Pemindaian selesai",
        description: "Pemindaian error berhasil diselesaikan",
      },
    },
    cleanup: {
      name: "Pembersihan log error",
      description:
        "Menghapus log error yang lebih lama dari 6 bulan dan membatasi total baris hingga 100 ribu",
      post: {
        title: "Pembersihan log error",
        titleShort: "Bersihkan log",
        description:
          "Hapus entri log error lama (berdasarkan waktu dan batas jumlah) agar database tetap ringan",
        container: {
          title: "Hasil pembersihan",
          description: "Jumlah log error yang dihapus",
        },
        response: {
          deletedCount: "Total dihapus",
          deletedByTime: "Dihapus karena usia",
          deletedByCount: "Dihapus karena batas baris",
          retentionDays: "Hari retensi",
          maxRows: "Batas baris",
        },
        success: {
          title: "Pembersihan selesai",
          description: "Log error lama berhasil dibersihkan",
        },
      },
    },
  },
  csvProcessor: {
    description: "Memproses pekerjaan impor CSV secara bertahap",
  },
  imapSync: {
    description: "Menyinkronkan akun, folder, dan pesan IMAP secara otomatis",
  },
  newsletterUnsubscribeSync: {
    description:
      "Menyinkronkan status prospek untuk berhenti berlangganan buletin",
  },
  cronSystem: {
    history: {
      category: "Manajemen tugas",

      errors: {
        cronTaskNotFound: "Tugas cron tidak ditemukan",
        repositoryInternalError: "Terjadi kesalahan internal",
        fetchCronTaskHistory: "Gagal mengambil riwayat tugas cron",
      },

      get: {
        tags: {
          tasks: "Tugas",
          monitoring: "Pemantauan",
        },
        title: "Riwayat eksekusi tugas",
        description: "Lihat catatan riwayat eksekusi untuk tugas cron",
        fields: {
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
              PENDING: "Tertunda",
              SCHEDULED: "Terjadwal",
              RUNNING: "Berjalan",
              COMPLETED: "Selesai",
              FAILED: "Gagal",
              ERROR: "Error",
              TIMEOUT: "Timeout",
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
            title: "Jumlah total",
          },
          hasMore: {
            title: "Masih ada hasil",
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
            description: "Parameter permintaan tidak valid",
          },
          internal: {
            title: "Kesalahan internal server",
            description: "Gagal mengambil riwayat tugas",
          },
          unauthorized: {
            title: "Belum masuk",
            description: "Anda tidak memiliki izin untuk melihat riwayat tugas",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Tugas atau catatan eksekusi tidak ditemukan",
          },
          network: {
            title: "Kesalahan jaringan",
            description:
              "Terjadi gangguan jaringan saat mengambil riwayat tugas",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Akses ke riwayat tugas tidak diizinkan",
          },
          server: {
            title: "Kesalahan server",
            description: "Terjadi kesalahan internal server",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
          unsavedChanges: {
            titleChanges: "Perubahan belum disimpan",
            title: "Perubahan belum disimpan",
            description: "Ada perubahan yang belum disimpan",
          },
          conflict: {
            title: "Konflik",
            description: "Terjadi konflik data",
          },
        },
        success: {
          title: "Riwayat dimuat",
          description: "Riwayat eksekusi tugas berhasil dimuat",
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
        title: "Riwayat eksekusi tugas",
        loading: "Memuat riwayat...",
        header: {
          tasks: "Tugas",
          stats: "Statistik",
          pulse: "Pulse",
          refresh: "Muat ulang",
        },
        summary: {
          total: "Total",
          successful: "Berhasil",
          failed: "Gagal",
          successRate: "Tingkat keberhasilan",
          avgDuration: "Durasi rata-rata",
        },
        search: {
          placeholder: "Cari tugas...",
        },
        filter: {
          all: "Semua",
          running: "Berjalan",
          completed: "Selesai",
          failed: "Gagal",
          timeout: "Timeout",
          cancelled: "Dibatalkan",
        },
        col: {
          taskName: "Nama tugas",
          status: "Status",
          duration: "Durasi",
          started: "Dimulai",
          completed: "Selesai",
          environment: "Lingkungan",
          error: "Error",
        },
        empty: "Belum ada riwayat eksekusi",
        result: "Hasil",
        error: {
          collapse: "Tutup detail error",
          label: "Error",
        },
        pagination: {
          info: "Halaman {{page}} dari {{totalPages}} (total {{total}})",
          prev: "Sebelumnya",
          next: "Berikutnya",
        },
      },
    },
    stats: {
      category: "Manajemen tugas",

      errors: {
        fetchCronTaskStats: "Gagal mengambil statistik tugas cron",
      },

      get: {
        title: "Statistik tugas cron",
        description: "Ambil statistik dan metrik lengkap untuk tugas cron",
        tag: "Statistik cron",
        form: {
          title: "Permintaan statistik cron",
          description: "Atur parameter untuk mengambil statistik tugas cron",
        },
        fields: {
          period: {
            title: "Periode waktu",
            description: "Periode waktu untuk agregasi statistik",
          },
          type: {
            title: "Jenis statistik",
            description: "Jenis statistik yang diambil",
          },
          taskId: {
            title: "ID tugas",
            description:
              "ID tugas tertentu untuk memfilter statistik (opsional)",
          },
          limit: {
            title: "Batas hasil",
            description: "Jumlah maksimum hasil yang dikembalikan",
          },
          timePeriod: {
            title: "Periode waktu",
          },
          dateRangePreset: {
            title: "Preset rentang tanggal",
          },
          taskName: {
            title: "Nama tugas",
          },
          taskStatus: {
            title: "Status tugas",
          },
          taskPriority: {
            title: "Prioritas tugas",
          },
          healthStatus: {
            title: "Status kesehatan",
          },
          minDuration: {
            title: "Durasi minimum",
          },
          maxDuration: {
            title: "Durasi maksimum",
          },
          includeDisabled: {
            title: "Sertakan yang nonaktif",
          },
          includeSystemTasks: {
            title: "Sertakan tugas sistem",
          },
          hasRecentFailures: {
            title: "Ada kegagalan baru-baru ini",
          },
          hasTimeout: {
            title: "Pernah timeout",
          },
          search: {
            title: "Cari",
          },
        },
        period: {
          hour: "Per jam",
          day: "Harian",
          week: "Mingguan",
          month: "Bulanan",
        },
        type: {
          overview: "Ringkasan",
          performance: "Performa",
          errors: "Analisis error",
          trends: "Analisis tren",
        },
        response: {
          totalTasks: { title: "Total tugas" },
          executedTasks: { title: "Tugas dijalankan" },
          successfulTasks: { title: "Tugas berhasil" },
          failedTasks: { title: "Tugas gagal" },
          averageExecutionTime: { title: "Rata-rata waktu eksekusi (ms)" },
          totalExecutions: { title: "Total eksekusi" },
          executionsLast24h: { title: "Eksekusi 24 jam terakhir" },
          successRate: { title: "Tingkat keberhasilan (%)" },
          successfulExecutions: { title: "Eksekusi berhasil" },
          failedExecutions: { title: "Eksekusi gagal" },
          failureRate: { title: "Tingkat kegagalan (%)" },
          avgExecutionTime: { title: "Rata-rata waktu eksekusi (ms)" },
          minExecutionTime: { title: "Waktu eksekusi min (ms)" },
          maxExecutionTime: { title: "Waktu eksekusi maks (ms)" },
          medianExecutionTime: { title: "Median waktu eksekusi (ms)" },
          pendingExecutions: { title: "Eksekusi tertunda" },
          runningExecutions: { title: "Eksekusi berjalan" },
          activeTasks: { title: "Tugas aktif" },
          systemStatus: { title: "Status sistem" },
          uptime: { title: "Uptime" },
          healthyTasks: { title: "Tugas sehat" },
          degradedTasks: { title: "Tugas menurun" },
          systemLoad: { title: "Beban sistem (%)" },
          queueSize: { title: "Ukuran antrean" },
        },
        errors: {
          server: {
            title: "Kesalahan server",
            description:
              "Terjadi kesalahan internal server saat mengambil statistik",
          },
          validation: {
            title: "Kesalahan validasi",
            description: "Parameter yang diberikan tidak valid",
          },
          unauthorized: {
            title: "Belum masuk",
            description: "Autentikasi diperlukan untuk mengakses statistik",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Izin tidak mencukupi untuk mengakses statistik",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Statistik yang diminta tidak ditemukan",
          },
          conflict: {
            title: "Konflik",
            description: "Terjadi konflik saat memproses permintaan",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi gangguan jaringan saat mengambil statistik",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Ada perubahan belum disimpan yang perlu ditangani",
          },
        },
        success: {
          title: "Statistik dimuat",
          description: "Statistik tugas cron berhasil dimuat",
        },
      },
      priority: {
        critical: "Kritis",
        high: "Tinggi",
        medium: "Sedang",
        low: "Rendah",
        background: "Latar belakang",
      },
      widget: {
        title: "Statistik cron",
        loading: "Memuat statistik...",
        viewTasks: "Tugas",
        viewHistory: "Riwayat",
        viewPulse: "Pulse",
        refresh: "Muat ulang",
        totalTasks: "Total tugas",
        executedTasks: "Tugas dijalankan",
        successfulTasks: "Berhasil",
        failedTasks: "Gagal",
        successRate: "Tingkat keberhasilan",
        avgDuration: "Durasi rata-rata",
        overallSuccessRate: "Tingkat keberhasilan total",
        activeTasks: "Tugas aktif",
        runningExecutions: "Berjalan",
        pendingExecutions: "Tertunda",
        healthyTasks: "Tugas sehat",
        degradedTasks: "Tugas menurun",
        systemLoad: "Beban sistem",
        queueSize: "Ukuran antrean",
        executionsLast24h: "24 jam terakhir",
        tasksByStatus: "Tugas menurut status",
        tasksByPriority: "Tugas menurut prioritas",
        topPerforming: "Tugas berkinerja terbaik",
        problemTasks: "Tugas bermasalah",
        recentActivity: "Aktivitas terbaru",
        dailyStats: "Statistik harian",
        systemStatus: {
          healthy: "Sehat",
          warning: "Peringatan",
          critical: "Kritis",
          unknown: "Tidak diketahui",
        },
        uptime: "Uptime",
        col: {
          rank: "#",
          taskName: "Nama tugas",
          executions: "Eksekusi",
          avgDuration: "Durasi rata-rata",
          failures: "Kegagalan",
          failureRate: "Tingkat kegagalan",
          date: "Tanggal",
          successes: "Berhasil",
          uniqueTasks: "Tugas unik",
        },
      },
    },
    task: {
      category: "Sistem",
      tags: {
        cron: "Cron",
        scheduling: "Penjadwalan",
      },
      get: {
        title: "Detail tugas cron",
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
          },
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description: "ID tugas yang diberikan tidak valid",
          },
          unauthorized: {
            title: "Belum masuk",
            description: "Anda tidak memiliki izin untuk melihat tugas ini",
          },
          notFound: {
            title: "Tugas tidak ditemukan",
            description: "Tugas yang diminta tidak ditemukan",
          },
          internal: {
            title: "Kesalahan internal server",
            description: "Terjadi kesalahan saat mengambil tugas",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Anda tidak memiliki izin untuk mengakses tugas ini",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi gangguan jaringan",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
          unsaved: {
            title: "Perubahan belum disimpan",
            description: "Ada perubahan yang belum disimpan",
          },
          conflict: {
            title: "Konflik",
            description: "Terjadi konflik",
          },
        },
        success: {
          retrieved: {
            title: "Tugas dimuat",
            description: "Tugas berhasil dimuat",
          },
        },
      },
      put: {
        title: "Perbarui tugas cron",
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
            label: "Mode output",
            description: "Kapan notifikasi dikirim setelah eksekusi",
            placeholder: "Pilih mode output",
          },
          description: {
            label: "Deskripsi",
            description: "Deskripsi tugas",
            placeholder: "Masukkan deskripsi tugas",
          },
          schedule: {
            label: "Jadwal",
            description: "Ekspresi jadwal cron",
            placeholder: "*/5 * * * *",
          },
          enabled: {
            label: "Aktif",
            description: "Apakah tugas ini diaktifkan",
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
            label: "Timeout (ms)",
            description:
              "Batas waktu eksekusi dalam milidetik (mis. 300000 = 5 menit)",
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
            label: "Jeda percobaan ulang (ms)",
            description:
              "Jeda antar percobaan ulang dalam milidetik (mis. 5000 = 5 detik)",
            placeholder: "5000",
          },
          taskInput: {
            label: "Input tugas",
            description: "Data input JSON untuk tugas",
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
            label: "Instance target",
            description:
              "ID instance tempat tugas ini dijalankan. Kosongkan untuk berjalan hanya di instance host.",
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
          },
          success: {
            title: "Berhasil",
          },
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description: "Data yang diberikan tidak valid",
          },
          unauthorized: {
            title: "Belum masuk",
            description: "Anda tidak memiliki izin untuk memperbarui tugas ini",
          },
          notFound: {
            title: "Tugas tidak ditemukan",
            description: "Tugas yang akan diperbarui tidak ditemukan",
          },
          internal: {
            title: "Kesalahan internal server",
            description: "Terjadi kesalahan saat memperbarui tugas",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Anda tidak memiliki izin untuk memperbarui tugas ini",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi gangguan jaringan",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
          unsaved: {
            title: "Perubahan belum disimpan",
            description: "Ada perubahan yang belum disimpan",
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
        description: "Hapus tugas cron",
        container: {
          title: "Hapus tugas cron",
          description: "Hapus tugas dari sistem",
        },
        fields: {
          id: {
            label: "ID tugas",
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
            title: "Kesalahan validasi",
            description: "ID tugas yang diberikan tidak valid",
          },
          unauthorized: {
            title: "Belum masuk",
            description: "Anda tidak memiliki izin untuk menghapus tugas ini",
          },
          notFound: {
            title: "Tugas tidak ditemukan",
            description: "Tugas yang akan dihapus tidak ditemukan",
          },
          internal: {
            title: "Kesalahan internal server",
            description: "Terjadi kesalahan saat menghapus tugas",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Anda tidak memiliki izin untuk menghapus tugas ini",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi gangguan jaringan",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
          unsaved: {
            title: "Perubahan belum disimpan",
            description: "Ada perubahan yang belum disimpan",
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
        pending: "Tertunda",
        running: "Berjalan",
        completed: "Selesai",
        failed: "Gagal",
        timeout: "Timeout",
        cancelled: "Dibatalkan",
        skipped: "Dilewati",
        blocked: "Diblokir",
        scheduled: "Terjadwal",
        stopped: "Dihentikan",
        error: "Error",
      },
      taskCategory: {
        development: "Pengembangan",
        build: "Build",
        watch: "Watch",
        generator: "Generator",
        test: "Pengujian",
        maintenance: "Pemeliharaan",
        database: "Database",
        system: "Sistem",
        monitoring: "Pemantauan",
      },
      outputMode: {
        storeOnly: "Simpan saja",
        notifyOnFailure: "Notifikasi saat gagal",
        notifyAlways: "Selalu beri notifikasi",
      },
      widget: {
        notFound: "Tugas tidak ditemukan",
        never: "Tidak pernah",
        history: "Riwayat",
        edit: "Ubah",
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
        schedule: "Jadwal",
        timezone: "Zona waktu",
        createdAt: "Dibuat",
        updatedAt: "Diperbarui",
        owner: "Pemilik",
        ownerSystem: "Sistem",
        ownerUser: "Pengguna",
        outputMode: "Mode output",
        outputModes: {
          storeOnly: "Simpan saja",
          notifyOnFailure: "Notifikasi saat gagal",
          notifyAlways: "Selalu beri notifikasi",
        },
        stats: {
          totalExecutions: "Total eksekusi",
          successful: "Berhasil",
          errors: "Error",
          successRate: "Tingkat keberhasilan",
        },
        timingSection: "Pengaturan waktu",
        timing: {
          avgDuration: "Durasi rata-rata",
          lastDuration: "Durasi terakhir",
          lastRun: "Terakhir dijalankan",
          nextRun: "Jadwal berikutnya",
          timeout: "Timeout",
          retries: "Percobaan ulang",
          retryDelay: "Jeda percobaan ulang",
        },
        lastExecutionError: "Error terakhir",
        run: "Jalankan sekarang",
        runSuccess: "Tugas berhasil dijalankan",
        running: "Menjalankan...",
        refresh: "Muat ulang",
        taskInput: {
          title: "Input tugas",
          loading: "Memuat definisi endpoint...",
          notFound: "Definisi endpoint untuk tugas ini tidak ditemukan",
          empty: "Belum ada parameter input yang diatur",
          editTitle: "Parameter input tugas",
          editDescription: "Atur parameter input untuk endpoint tugas ini",
        },
      },
    },
    tasks: {
      category: "Endpoint API",
      tags: {
        tasks: "Tugas",
        cron: "Cron",
        scheduling: "Penjadwalan",
      },
      errors: {
        fetchCronTasks: "Gagal mengambil tugas cron",
        createCronTask: "Gagal membuat tugas cron",
        invalidTaskInput:
          "Input tugas tidak sesuai dengan skema permintaan endpoint",
        endpointNotFound: "Endpoint untuk ID rute tersebut tidak ditemukan",
        targetInstanceForbidden:
          "Hanya administrator yang dapat menetapkan instance target untuk tugas",
      },
      list: {
        columns: {
          createdAt: "Dibuat pada",
          updatedAt: "Diperbarui pada",
        },
      },
      get: {
        title: "Daftar tugas cron",
        description: "Ambil daftar tugas cron dengan filter opsional",
        container: {
          title: "Daftar tugas cron",
          description: "Filter dan lihat tugas cron",
        },
        fields: {
          status: {
            label: "Status",
            description: "Filter berdasarkan status tugas",
            placeholder: "Pilih status...",
          },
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
          enabled: {
            label: "Status",
            description: "Filter berdasarkan status aktif",
            placeholder: "Semua tugas",
          },
          hidden: {
            label: "Visibilitas",
            description:
              "Filter berdasarkan status tersembunyi (bawaan: hanya yang terlihat)",
            placeholder: "Tugas terlihat",
          },
          search: {
            label: "Cari",
            description:
              "Filter tugas berdasarkan nama, rute, deskripsi, atau kategori",
            placeholder: "Cari tugas...",
          },
          sort: {
            label: "Urutkan",
            description: "Urutan tampilan daftar tugas",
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
            title: "Tugas",
          },
          task: {
            title: "Tugas",
            description: "Informasi masing-masing tugas",
            id: "ID tugas",
            name: "Nama tugas",
            taskDescription: "Deskripsi",
            schedule: "Jadwal",
            enabled: "Aktif",
            hidden: "Tersembunyi",
            priority: "Prioritas",
            status: "Status",
            category: "Kategori",
            lastRun: "Terakhir dijalankan",
            nextRun: "Jadwal berikutnya",
            version: "Versi",
            timezone: "Zona waktu",
            timeout: "Timeout (ms)",
            retries: "Percobaan ulang",
            retryDelay: "Jeda percobaan ulang (ms)",
            lastExecutedAt: "Terakhir dieksekusi pada",
            lastExecutionStatus: "Status eksekusi terakhir",
            lastExecutionError: "Error eksekusi terakhir",
            lastExecutionDuration: "Durasi eksekusi terakhir (ms)",
            nextExecutionAt: "Eksekusi berikutnya pada",
            executionCount: "Jumlah eksekusi",
            successCount: "Jumlah berhasil",
            errorCount: "Jumlah error",
            averageExecutionTime: "Rata-rata waktu eksekusi (ms)",
            createdAt: "Dibuat pada",
            updatedAt: "Diperbarui pada",
          },
          totalTasks: "Total tugas",
        },
        errors: {
          internal: {
            title: "Terjadi kesalahan internal server saat mengambil tugas",
            description:
              "Terjadi kesalahan yang tidak terduga saat memuat daftar tugas",
          },
          unauthorized: {
            title: "Akses tidak diizinkan ke daftar tugas",
            description: "Anda tidak memiliki izin untuk melihat daftar tugas",
          },
          validation: {
            title: "Parameter permintaan tidak valid",
            description: "Parameter permintaan yang diberikan tidak valid",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Akses ke data ini tidak diizinkan",
          },
          notFound: {
            title: "Tugas tidak ditemukan",
            description: "Tidak ada tugas yang cocok dengan kriteria",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi gangguan jaringan saat mengambil tugas",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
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
            title: "Daftar tugas dimuat",
            description: "Daftar tugas berhasil dimuat",
          },
        },
      },
      post: {
        title: "Buat tugas cron",
        description: "Buat tugas cron baru",
        container: {
          title: "Buat tugas",
          description: "Atur tugas cron baru",
        },
        fields: {
          id: {
            label: "ID tugas",
            description:
              "Pengenal unik dan stabil untuk tugas ini (mis. 'db-health')",
            placeholder: "Masukkan ID tugas...",
          },
          routeId: {
            label: "ID rute",
            description:
              "Pengenal handler: nama tugas, alias endpoint, atau 'cron-steps'",
            placeholder: "Masukkan ID rute...",
          },
          displayName: {
            label: "Nama tampilan",
            description: "Label yang mudah dibaca untuk tugas ini",
            placeholder: "Masukkan nama tampilan...",
          },
          outputMode: {
            label: "Mode output",
            description: "Kapan notifikasi dikirim setelah eksekusi",
            placeholder: "Pilih mode output...",
          },
          description: {
            label: "Deskripsi",
            description: "Deskripsi tugas",
            placeholder: "Masukkan deskripsi...",
          },
          schedule: {
            label: "Jadwal",
            description: "Ekspresi jadwal cron",
            placeholder: "*/5 * * * *",
          },
          priority: {
            label: "Prioritas",
            description: "Tingkat prioritas tugas",
          },
          category: {
            label: "Kategori",
            description: "Kategori tugas",
          },
          enabled: {
            label: "Aktif",
            description: "Aktifkan atau nonaktifkan tugas",
          },
          hidden: {
            label: "Tersembunyi",
            description:
              "Sembunyikan tugas ini dari prompt sistem AI dan daftar tugas bawaan",
          },
          timeout: {
            label: "Timeout (ms)",
            description: "Batas waktu eksekusi dalam milidetik",
          },
          retries: {
            label: "Percobaan ulang",
            description: "Jumlah percobaan ulang",
          },
          retryDelay: {
            label: "Jeda percobaan ulang (ms)",
            description: "Jeda antar percobaan ulang dalam milidetik",
          },
          taskInput: {
            label: "Input tugas",
            description: "Data input JSON untuk tugas",
          },
          runOnce: {
            label: "Jalankan sekali",
            description: "Jalankan tugas ini satu kali saja lalu nonaktifkan",
          },
          targetInstance: {
            label: "Instance target",
            description:
              "ID instance tempat tugas ini dijalankan (mis. 'hermes', 'thea-prod'). Kosongkan untuk berjalan hanya di instance host.",
            placeholder: "Kosongkan untuk host saja",
          },
        },
        response: {
          task: {
            title: "Tugas dibuat",
          },
        },
        errors: {
          validation: {
            title: "Validasi gagal",
            description: "Data tugas yang diberikan tidak valid",
          },
          unauthorized: {
            title: "Belum masuk",
            description: "Anda tidak memiliki izin untuk membuat tugas",
          },
          internal: {
            title: "Kesalahan internal",
            description: "Terjadi kesalahan saat membuat tugas",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Akses ke data ini tidak diizinkan",
          },
          conflict: {
            title: "Konflik",
            description: "Tugas dengan nama ini sudah ada",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi gangguan jaringan",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Data yang diminta tidak ditemukan",
          },
          unsaved: {
            title: "Perubahan belum disimpan",
            description: "Ada perubahan yang belum disimpan",
          },
        },
        success: {
          created: {
            title: "Tugas dibuat",
            description: "Tugas berhasil dibuat",
          },
        },
      },
      widget: {
        title: "Tugas cron",
        loading: "Memuat tugas...",
        header: {
          stats: "Statistik",
          graphs: "Grafik",
          history: "Riwayat",
          queue: "Antrean",
          refresh: "Muat ulang",
          create: "Tugas baru",
        },
        filter: {
          all: "Semua",
          running: "Berjalan",
          completed: "Selesai",
          failed: "Gagal",
          pending: "Tertunda",
          disabled: "Nonaktif",
          allPriorities: "Semua prioritas",
          allCategories: "Semua kategori",
          visible: "Terlihat",
          hiddenOnly: "Tersembunyi",
          allTasks: "Semua tugas",
        },
        search: {
          placeholder: "Cari tugas...",
        },
        sort: {
          nameAsc: "Nama A-Z",
          nameDesc: "Nama Z-A",
          schedule: "Jadwal",
          lastRunNewest: "Terakhir jalan (terbaru)",
          executionsMost: "Eksekusi terbanyak",
        },
        task: {
          executions: "Eksekusi:",
          lastRun: "Terakhir dijalankan:",
          never: "Tidak pernah",
          nextRun: "Jadwal berikutnya:",
          notScheduled: "Tidak terjadwal",
          routeId: "ID rute",
          hiddenBadge: "Tersembunyi",
          owner: {
            system: "Sistem",
            user: "Pengguna",
          },
          outputMode: {
            storeOnly: "Simpan saja",
            notifyOnFailure: "Notifikasi saat gagal",
            notifyAlways: "Selalu beri notifikasi",
          },
        },
        action: {
          view: "Lihat detail",
          history: "Lihat riwayat",
          edit: "Ubah tugas",
          delete: "Hapus tugas",
          runNow: "Jalankan sekarang",
        },
        bulk: {
          selected: "{count} dipilih",
          selectAll: "Pilih semua",
          clearSelection: "Batalkan pilihan",
          enable: "Aktifkan",
          disable: "Nonaktifkan",
          runNow: "Jalankan sekarang",
          delete: "Hapus",
          confirmDeleteTitle: "Hapus tugas?",
          confirmDelete:
            "Hapus {count} tugas? Tindakan ini tidak dapat dibatalkan.",
          cancel: "Batal",
          success: "{succeeded} berhasil, {failed} gagal",
        },
        empty: {
          noTasks: "Belum ada tugas cron",
          noTasksDesc: "Buat tugas cron pertama Anda untuk memulai",
          noMatches: "Tidak ada tugas yang sesuai filter",
          noMatchesDesc: "Coba ubah kata pencarian atau kriteria filter Anda",
          clearFilters: "Hapus filter",
        },
      },
    },
    errors: {
      fetch_all_failed: "Gagal mengambil daftar tugas cron",
      fetch_by_id_failed: "Gagal mengambil tugas cron berdasarkan ID",
      fetch_by_name_failed: "Gagal mengambil tugas cron berdasarkan nama",
      create_failed: "Gagal membuat tugas cron",
      update_failed: "Gagal memperbarui tugas cron",
      delete_failed: "Gagal menghapus tugas cron",
      not_found: "Tugas cron tidak ditemukan",
      execution_create_failed: "Gagal membuat eksekusi tugas cron",
      execution_update_failed: "Gagal memperbarui eksekusi tugas cron",
      execution_not_found: "Eksekusi tugas cron tidak ditemukan",
      executions_fetch_failed: "Gagal mengambil eksekusi tugas cron",
      recent_executions_fetch_failed: "Gagal mengambil eksekusi cron terbaru",
      schedules_fetch_failed: "Gagal mengambil jadwal tugas cron",
      schedule_update_failed: "Gagal memperbarui jadwal tugas cron",
      schedule_not_found: "Jadwal tugas cron tidak ditemukan",
      statistics_fetch_failed: "Gagal mengambil statistik tugas cron",
    },
  },
  pulseSystem: {
    execute: {
      category: "Eksekusi Pulse",
      tags: {
        execute: "Jalankan",
      },
      post: {
        title: "Jalankan Pulse",
        description: "Jalankan pemantauan kesehatan Pulse dan eksekusi tugas",
        container: {
          title: "Eksekusi Pulse",
          description: "Jalankan pemantauan Pulse dan eksekusi tugas terjadwal",
        },
        fields: {
          dryRun: {
            label: "Simulasi (dry run)",
            description: "Jalankan simulasi tanpa membuat perubahan nyata",
          },
          taskNames: {
            label: "Nama tugas",
            description: "Nama tugas tertentu yang ingin dijalankan (opsional)",
          },
          force: {
            label: "Paksa eksekusi",
            description:
              "Paksa eksekusi meskipun tugas belum waktunya berjalan",
          },
          success: {
            title: "Berhasil",
          },
          message: {
            title: "Pesan",
          },
        },
        response: {
          pulseId: "ID Pulse",
          executedAt: "Dieksekusi pada",
          totalTasksDiscovered: "Total tugas ditemukan",
          tasksDue: "Tugas jatuh tempo",
          tasksExecuted: "Tugas dijalankan",
          tasksSucceeded: "Tugas berhasil",
          tasksFailed: "Tugas gagal",
          tasksSkipped: "Tugas dilewati",
          totalExecutionTimeMs: "Total waktu eksekusi (ms)",
          errors: "Error",
          summary: "Ringkasan eksekusi",
          results: "Hasil",
          resultsDescription: "Hasil eksekusi tugas",
          taskName: "Nama tugas",
          success: "Berhasil",
          duration: "Durasi",
          message: "Pesan",
          executionFailed: "Eksekusi gagal",
          dryRunSuccess: "Simulasi berhasil diselesaikan",
          executionSuccess: "Eksekusi berhasil diselesaikan",
        },
        examples: {
          basic: {
            title: "Eksekusi Pulse dasar",
          },
          dryRun: {
            title: "Eksekusi simulasi",
          },
          success: {
            title: "Eksekusi berhasil",
          },
        },
        errors: {
          unauthorized: {
            title: "Belum masuk",
            description: "Autentikasi diperlukan",
          },
          internal: {
            title: "Kesalahan internal",
            description: "Terjadi kesalahan internal server",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi gangguan jaringan",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Akses tidak diizinkan",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Data tidak ditemukan",
          },
          conflict: {
            title: "Konflik",
            description: "Terjadi konflik data",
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
        success: {
          title: "Berhasil",
          description: "Operasi berhasil diselesaikan",
        },
      },
    },
    status: {
      category: "Status Pulse",
      tags: {
        status: "Status",
      },
      get: {
        title: "Status Pulse",
        description: "Lihat status pemantauan kesehatan Pulse",
        container: {
          title: "Status kesehatan Pulse",
          description: "Pantau kesehatan dan statistik eksekusi Pulse",
        },
        fields: {
          status: {
            title: "Status",
            label: "Status Pulse",
            description: "Status kesehatan Pulse saat ini",
          },
          lastPulseAt: {
            title: "Pulse terakhir pada",
            label: "Pulse terakhir",
            description: "Waktu eksekusi Pulse terakhir",
          },
          successRate: {
            title: "Tingkat keberhasilan",
            label: "Tingkat keberhasilan",
            description: "Persentase eksekusi Pulse yang berhasil",
          },
          totalExecutions: {
            title: "Total eksekusi",
            label: "Total eksekusi",
            description: "Jumlah total eksekusi Pulse",
          },
        },
        examples: {
          basic: {
            title: "Permintaan status dasar",
          },
          success: {
            title: "Respons status berhasil",
          },
        },
        errors: {
          unauthorized: {
            title: "Belum masuk",
            description: "Autentikasi diperlukan",
          },
          internal: {
            title: "Kesalahan internal",
            description: "Terjadi kesalahan internal server",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi gangguan jaringan",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Akses tidak diizinkan",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Data tidak ditemukan",
          },
          conflict: {
            title: "Konflik",
            description: "Terjadi konflik data",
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
        success: {
          title: "Berhasil",
          description: "Operasi berhasil diselesaikan",
        },
      },
    },
    history: {
      category: "Manajemen tugas",

      tags: {
        pulse: "Pulse",
        monitoring: "Pemantauan",
      },

      errors: {
        fetchCronTaskHistory: "Gagal mengambil riwayat eksekusi Pulse",
      },

      get: {
        title: "Riwayat eksekusi Pulse",
        description: "Lihat catatan riwayat siklus eksekusi Pulse",
        fields: {
          startDate: {
            label: "Tanggal mulai",
            description: "Filter siklus Pulse setelah tanggal ini",
          },
          endDate: {
            label: "Tanggal akhir",
            description: "Filter siklus Pulse sebelum tanggal ini",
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
          executions: { title: "Eksekusi Pulse" },
          totalCount: { title: "Jumlah total" },
          hasMore: { title: "Masih ada hasil" },
          summary: { title: "Ringkasan eksekusi" },
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description: "Parameter permintaan tidak valid",
          },
          network: {
            title: "Kesalahan jaringan",
            description:
              "Terjadi gangguan jaringan saat mengambil riwayat Pulse",
          },
          unauthorized: {
            title: "Belum masuk",
            description: "Anda tidak memiliki izin untuk melihat riwayat Pulse",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Akses ke riwayat Pulse tidak diizinkan",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Catatan eksekusi Pulse tidak ditemukan",
          },
          server: {
            title: "Kesalahan server",
            description: "Terjadi kesalahan internal server",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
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
          description: "Riwayat eksekusi Pulse berhasil dimuat",
        },
      },
      pulse: {
        execution: {
          success: "Berhasil",
          failure: "Gagal",
          timeout: "Timeout",
          cancelled: "Dibatalkan",
          pending: "Tertunda",
        },
      },
      widget: {
        title: "Riwayat Pulse",
        empty: "Belum ada eksekusi Pulse",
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
          timeout: "Timeout",
        },
        pagination: {
          info: "Halaman {{page}} dari {{totalPages}} (total {{total}})",
          prev: "Sebelumnya",
          next: "Berikutnya",
        },
      },
    },
    success: {
      title: "Berhasil",
      description: "Pulse berhasil dijalankan",
      content: "Berhasil",
    },
    container: {
      title: "Kontainer Pulse",
      description: "Deskripsi kontainer Pulse",
    },
  },
  unifiedRunner: {
    category: "Manajemen tugas",

    description:
      "Menjalankan tugas latar belakang dan mengelola tugas sampingan",
    common: {
      taskName: "Nama tugas",
      taskNamesDescription: "Daftar nama tugas untuk difilter",
      detailed: "Detail",
      detailedDescription: "Sertakan informasi lengkap",
      active: "Aktif",
      total: "Total",
      uptime: "Uptime",
      id: "ID",
      status: "Status",
      lastRun: "Terakhir dijalankan",
      nextRun: "Jadwal berikutnya",
      schedule: "Jadwal",
    },
    post: {
      title: "Task runner terpadu",
      description:
        "Kelola task runner terpadu untuk tugas latar belakang dan tugas sampingan",
      container: {
        title: "Manajemen task runner terpadu",
        description:
          "Kendalikan task runner terpadu yang mengelola tugas latar belakang sekaligus tugas sampingan",
      },
      fields: {
        action: {
          label: "Aksi",
          description: "Aksi yang dijalankan pada task runner",
          options: {
            start: "Mulai runner",
            stop: "Hentikan runner",
            status: "Cek status",
            restart: "Mulai ulang runner",
          },
        },
        taskFilter: {
          label: "Filter tugas",
          description: "Filter tugas berdasarkan jenis",
          options: {
            all: "Semua tugas",
            cron: "Hanya tugas cron",
            side: "Hanya tugas sampingan",
          },
        },
        dryRun: {
          label: "Simulasi (dry run)",
          description: "Jalankan simulasi tanpa membuat perubahan nyata",
        },
      },
      response: {
        success: "Operasi berhasil",
        actionResult: "Hasil aksi",
        message: "Pesan respons",
        timestamp: "Waktu",
      },
      reasons: {
        previousInstanceRunning: "Instance sebelumnya masih berjalan",
      },
      messages: {
        taskSkipped: "Tugas dilewati",
        taskCompleted: "Tugas berhasil diselesaikan",
      },
      errors: {
        unauthorized: {
          title: "Belum masuk",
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
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak diketahui",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Terjadi gangguan jaringan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses tidak diizinkan",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Data tidak ditemukan",
        },
        conflict: {
          title: "Konflik",
          description: "Terjadi konflik data",
        },
        unsaved: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
        execution: {
          title: "Kesalahan eksekusi tugas",
          description: "Gagal menjalankan tugas",
        },
        taskAlreadyRunning: {
          title: "Tugas sedang berjalan",
          description: "Tugas yang dimaksud masih berjalan",
        },
        sideTaskExecution: {
          title: "Kesalahan eksekusi tugas sampingan",
          description: "Gagal menjalankan tugas sampingan",
        },
      },
      success: {
        title: "Berhasil",
        description: "Operasi berhasil diselesaikan",
      },
    },
  },
};
