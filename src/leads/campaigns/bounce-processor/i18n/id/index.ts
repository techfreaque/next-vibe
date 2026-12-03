import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pengelolaan kampanye",
  tag: "Pemroses notifikasi gagal kirim",
  task: {
    description:
      "Cari notifikasi gagal kirim di kotak masuk IMAP, lalu ubah status prospek menjadi BOUNCED",
  },
  errors: {
    unauthorized: {
      title: "Autentikasi diperlukan",
      description: "Autentikasi diperlukan",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Akses ditolak",
    },
    validation: {
      title: "Kesalahan validasi",
      description: "Parameter permintaan tidak valid",
    },
    server: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan internal pada server",
    },
    unknown: {
      title: "Kesalahan tak dikenal",
      description: "Terjadi kesalahan tak dikenal",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Terjadi gangguan jaringan",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Sumber daya tidak ditemukan",
    },
    conflict: {
      title: "Konflik",
      description: "Terjadi konflik data",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
  },
  post: {
    title: "Pemroses notifikasi gagal kirim",
    titleShort: "Proses notifikasi gagal kirim",
    description: "Proses notifikasi gagal kirim dari IMAP",
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memproses notifikasi gagal kirim",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik data" },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    fields: {
      dryRun: {
        label: "Simulasi",
        description: "Jalankan tanpa menyimpan perubahan",
      },
      batchSize: {
        label: "Ukuran batch",
        description:
          "Jumlah maksimum notifikasi gagal kirim yang diproses sekali jalan",
      },
    },
    response: {
      bouncesFound: "Notifikasi gagal kirim ditemukan",
      leadsUpdated: "Prospek diperbarui",
      campaignsCancelled: "Kampanye dibatalkan",
    },
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      label: "Simpan pengaturan",
      loadingText: "Menyimpan...",
    },
    success: {
      title: "Pemrosesan notifikasi gagal kirim selesai",
      description: "Notifikasi gagal kirim berhasil diproses",
    },
  },
  get: {
    title: "Ambil pengaturan pemroses notifikasi gagal kirim",
    titleShort: "Pengaturan notifikasi gagal kirim",
    description:
      "Ambil pengaturan tugas pemroses notifikasi gagal kirim yang berjalan di latar belakang",
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik data" },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    response: {
      enabled: "Aktif",
      dryRun: "Mode simulasi",
      batchSize: "Ukuran batch",
      schedule: "Jadwal",
      priority: "Prioritas",
      timeout: "Batas waktu",
      retries: "Percobaan ulang",
      retryDelay: "Jeda sebelum mencoba lagi",
    },
    backButton: {
      label: "Kembali",
    },
    success: {
      title: "Pengaturan berhasil dimuat",
      description: "Pengaturan pemroses notifikasi gagal kirim berhasil dimuat",
    },
  },
  put: {
    title: "Pengaturan pemroses notifikasi gagal kirim",
    description:
      "Ubah pengaturan tugas pemroses notifikasi gagal kirim yang berjalan di latar belakang",
    enabled: {
      label: "Aktif",
      description:
        "Aktifkan atau nonaktifkan tugas pemroses notifikasi gagal kirim di latar belakang",
    },
    dryRun: {
      label: "Mode simulasi",
      description: "Cari notifikasi gagal kirim tanpa mengubah status prospek",
    },
    batchSize: {
      label: "Ukuran batch",
      description:
        "Jumlah maksimum notifikasi gagal kirim yang diproses sekali jalan (1–500)",
    },
    schedule: {
      label: "Jadwal",
      description:
        "Ekspresi cron untuk menjadwalkan pemroses notifikasi gagal kirim",
    },
    priority: {
      label: "Prioritas",
      description: "Tingkat prioritas tugas",
    },
    timeout: {
      label: "Batas waktu (ms)",
      description: "Batas waktu eksekusi dalam milidetik",
    },
    retries: {
      label: "Percobaan ulang",
      description: "Jumlah percobaan ulang jika tugas gagal",
    },
    retryDelay: {
      label: "Jeda sebelum mencoba lagi (ms)",
      description: "Jeda antara percobaan ulang dalam milidetik",
    },
    success: {
      title: "Pengaturan tersimpan",
      description:
        "Pengaturan pemroses notifikasi gagal kirim berhasil disimpan",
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
    title: "Pengaturan pemroses notifikasi gagal kirim",
    titleSaved: "Pengaturan tersimpan",
    saving: "Menyimpan...",
    save: "Simpan pengaturan",
    guidanceTitle: "Atur pemroses notifikasi gagal kirim di latar belakang",
    guidanceDescription:
      "Aktifkan atau nonaktifkan tugas cron untuk notifikasi gagal kirim, lalu atur jadwal dan ukuran batch.",
    runButton: "Jalankan sekarang",
    running: "Sedang berjalan...",
    done: "Selesai",
    sections: {
      general: "Umum",
      generalDescription:
        "Kelola status tugas pemroses notifikasi gagal kirim dan mode simulasinya.",
      schedule: "Jadwal",
      scheduleDescription:
        "Atur jadwal cron untuk memproses notifikasi gagal kirim.",
      processing: "Pemrosesan",
      processingDescription:
        "Tentukan berapa banyak notifikasi gagal kirim yang diproses sekali jalan.",
      advanced: "Lanjutan",
      advancedDescription: "Atur prioritas, batas waktu, dan percobaan ulang.",
    },
  },
};
