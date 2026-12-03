import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pengelolaan kampanye",
  tag: "Pemulai kampanye",
  task: {
    description:
      "Mulai kampanye bagi prospek baru dengan mengubah statusnya menjadi PENDING.",
  },
  errors: {
    server: {
      title: "Kesalahan server",
      description: "Gagal memproses permintaan untuk memulai kampanye.",
    },
    invalidTransition: "Perubahan status tidak valid untuk memulai kampanye.",
    unauthorized: {
      title: "Perlu masuk",
      description: "Perlu autentikasi",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Akses ditolak",
    },
    validation: {
      title: "Kesalahan validasi",
      description: "Parameter permintaan tidak valid",
    },
    unknown: {
      title: "Kesalahan tak dikenal",
      description: "Terjadi kesalahan tak dikenal.",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Terjadi gangguan jaringan.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Sumber daya tidak ditemukan.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan.",
    },
    conflict: {
      title: "Konflik",
      description: "Terjadi konflik data",
    },
  },
  post: {
    title: "Pemulai kampanye",
    titleShort: "Mulai kampanye",
    description: "Mulai kampanye untuk prospek baru.",
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Perlu autentikasi",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin.",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memulai kampanye.",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal.",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan.",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan.",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik data." },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan.",
      },
    },
    fields: {
      timezone: {
        label: "Zona waktu",
        description: "Zona waktu browser untuk konversi jam",
      },
      dryRun: {
        label: "Simulasi",
        description: "Jalankan tanpa menerapkan perubahan.",
      },
      force: {
        label: "Paksa jalankan",
        description: "Abaikan batasan hari dan jam pada jadwal.",
      },
    },
    response: {
      leadsProcessed: "Prospek diproses",
      leadsStarted: "Prospek yang masuk kampanye",
      leadsSkipped: "Prospek dilewati",
      executionTimeMs: "Waktu eksekusi (ms)",
      errors: "Kesalahan",
      quotaDetails: "Rincian kuota",
    },
    success: {
      title: "Tugas pemulai kampanye selesai",
      description: "Tugas pemulai kampanye berhasil dijalankan.",
    },
  },
  get: {
    title: "Ambil pengaturan pemulai kampanye",
    titleShort: "Pengaturan kampanye",
    description: "Ambil pengaturan pemulai kampanye.",
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Perlu autentikasi",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin.",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server.",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal.",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan.",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan.",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik data." },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan.",
      },
    },
    fields: {
      timezone: {
        label: "Zona waktu",
        description: "Zona waktu browser untuk konversi jam",
      },
    },
    response: {
      dryRun: "Mode simulasi",
      minAgeHours: "Usia minimum prospek (jam)",
      enabledDays: "Hari aktif",
      enabledHours: "Jam aktif",
      localeConfig: "Pengaturan bahasa dan wilayah",
      leadsPerWeek: "Prospek per minggu",
      schedule: "Jadwal",
      enabled: "Aktif",
      priority: "Prioritas",
      timeout: "Batas waktu",
      retries: "Jumlah percobaan ulang",
      retryDelay: "Jeda antarpercobaan",
    },
    success: {
      title: "Pengaturan berhasil dimuat",
      description: "Pengaturan pemulai kampanye berhasil dimuat.",
    },
  },
  put: {
    title: "Pengaturan pemulai kampanye",
    description: "Perbarui pengaturan pemulai kampanye.",
    dryRun: {
      label: "Mode simulasi",
      description: "Aktifkan mode simulasi untuk pengujian.",
    },
    minAgeHours: {
      label: "Usia minimum prospek (jam)",
      description:
        "Waktu minimum sejak prospek tercatat hingga dapat diproses (jam)",
    },
    enabledDays: {
      label: "Hari aktif",
      description: "Hari dalam seminggu saat kampanye boleh berjalan",
      monday: "Senin",
      tuesday: "Selasa",
      wednesday: "Rabu",
      thursday: "Kamis",
      friday: "Jumat",
      saturday: "Sabtu",
      sunday: "Minggu",
    },
    enabledHours: {
      label: "Jam aktif",
      description: "Jam dalam sehari saat kampanye boleh berjalan",
      start: {
        label: "Jam mulai",
        description: "Jam kampanye dimulai (0-23)",
      },
      end: {
        label: "Jam selesai",
        description: "Jam kampanye berakhir (0-23)",
      },
    },
    localeConfig: {
      label: "Pengaturan bahasa dan wilayah",
      description:
        "Atur jumlah prospek per minggu, hari aktif, dan jam aktif untuk setiap bahasa dan wilayah.",
    },
    leadsPerWeek: {
      label: "Prospek per minggu",
      description: "Jumlah maksimum prospek yang diproses per minggu",
    },
    schedule: {
      label: "Jadwal",
      description: "Jadwal eksekusi kampanye",
    },
    enabled: {
      label: "Aktif",
      description: "Aktifkan atau nonaktifkan pemulai kampanye.",
    },
    priority: {
      label: "Prioritas",
      description: "Tingkat prioritas eksekusi kampanye",
    },
    timeout: {
      label: "Batas waktu",
      description: "Batas waktu dalam milidetik",
    },
    retries: {
      label: "Jumlah percobaan ulang",
      description: "Jumlah percobaan ulang",
    },
    retryDelay: {
      label: "Jeda antarpercobaan",
      description: "Jeda antarpercobaan dalam milidetik",
    },
    success: {
      title: "Pengaturan disimpan",
      description: "Pengaturan pemulai kampanye berhasil disimpan.",
    },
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
  widget: {
    on: "Aktif",
    off: "Nonaktif",
    title: "Pemulai kampanye",
    titleSaved: "Pengaturan disimpan",
    description: "Mulai kampanye untuk prospek baru yang siap dihubungi.",
    saving: "Menyimpan...",
    save: "Simpan pengaturan",
    addLocale: "+ Tambah bahasa dan wilayah",
    guidanceTitle: "Atur pemulai kampanye",
    guidanceDescription:
      "Tentukan jadwal, hari dan jam aktif, target prospek mingguan, serta pengaturan tugas cron.",
    runButton: "Mulai kampanye",
    running: "Menjalankan...",
    done: "Selesai",
    perRunBudget:
      "~{{perRunBudget}} prospek per eksekusi · {{totalRunsPerWeek}} eksekusi per minggu",
    perRunBudgetFractional:
      "{{exactBudget}} per eksekusi · {{totalRunsPerWeek}} eksekusi per minggu (pecahan diakumulasi antar-eksekusi)",
    perRunBudgetZeroHint:
      "Naikkan kuota prospek mingguan atau kurangi frekuensi eksekusi",
    sections: {
      general: "Umum",
      generalDescription: "Aktifkan pemulai kampanye dan atur mode simulasi.",
      schedule: "Jadwal",
      scheduleDescription:
        "Tentukan kapan kampanye berjalan dengan jadwal cron, hari aktif, dan jam aktif.",
      hoursTimezoneNote:
        "Jam mengikuti zona waktu browser Anda ({{offset}}) dan disimpan sebagai UTC di server.",
      quotas: "Kuota",
      quotasDescription:
        "Tentukan jumlah prospek yang diproses per minggu untuk tiap bahasa dan wilayah.",
      advanced: "Lanjutan",
      advancedDescription:
        "Atur prioritas, batas waktu, dan percobaan ulang tugas.",
    },
    days: {
      mon: "Sen",
      tue: "Sel",
      wed: "Rab",
      thu: "Kam",
      fri: "Jum",
      sat: "Sab",
      sun: "Min",
    },
  },
};
