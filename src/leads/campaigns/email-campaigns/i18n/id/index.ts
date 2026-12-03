import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pengelolaan kampanye",
  tag: "Kampanye email",
  task: {
    description:
      "Kirim kampanye email otomatis ke prospek sesuai tahap dan jadwalnya",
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
    title: "Kampanye email",
    titleShort: "Kirim kampanye",
    description: "Proses kampanye email untuk prospek",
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
    fields: {
      batchSize: {
        label: "Ukuran batch",
        description: "Jumlah prospek yang diproses dalam satu batch",
      },
      maxEmailsPerRun: {
        label: "Batas email sekali jalan",
        description: "Jumlah maksimum email yang dikirim sekali jalan",
      },
      dryRun: {
        label: "Simulasi",
        description: "Jalankan tanpa mengirim email",
      },
    },
    response: {
      emailsScheduled: "Email dijadwalkan",
      emailsSent: "Email terkirim",
      emailsFailed: "Email gagal dikirim",
      leadsProcessed: "Prospek diproses",
    },
    success: {
      title: "Berhasil",
      description: "Operasi berhasil",
    },
  },
  get: {
    title: "Ambil pengaturan kampanye email",
    titleShort: "Pengaturan kampanye email",
    description:
      "Ambil pengaturan tugas kampanye email yang berjalan di latar belakang",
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
      maxEmailsPerRun: "Batas email sekali jalan",
      schedule: "Jadwal",
      priority: "Prioritas",
      timeout: "Batas waktu",
      retries: "Percobaan ulang",
      retryDelay: "Jeda sebelum mencoba lagi",
    },
    success: {
      title: "Pengaturan berhasil dimuat",
      description: "Pengaturan kampanye email berhasil dimuat",
    },
  },
  put: {
    title: "Pengaturan kampanye email",
    description:
      "Ubah pengaturan tugas kampanye email yang berjalan di latar belakang",
    enabled: {
      label: "Aktif",
      description:
        "Aktifkan atau nonaktifkan tugas kampanye email di latar belakang",
    },
    dryRun: {
      label: "Mode simulasi",
      description: "Proses email tanpa mengirimkannya",
    },
    batchSize: {
      label: "Ukuran batch",
      description: "Jumlah prospek yang diproses dalam satu batch (1–100)",
    },
    maxEmailsPerRun: {
      label: "Batas email sekali jalan",
      description:
        "Jumlah maksimum email yang dikirim tiap kali tugas latar belakang berjalan (1–1000)",
    },
    schedule: {
      label: "Jadwal",
      description: "Ekspresi cron untuk menjadwalkan kampanye email",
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
      description: "Pengaturan kampanye email berhasil disimpan",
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
    title: "Pengaturan kampanye email",
    titleSaved: "Pengaturan tersimpan",
    saving: "Menyimpan...",
    save: "Simpan pengaturan",
    guidanceTitle: "Atur kampanye email di latar belakang",
    guidanceDescription:
      "Aktifkan atau nonaktifkan tugas cron kampanye email, lalu atur jadwal, ukuran batch, dan cara menjalankannya.",
    runButton: "Jalankan sekarang",
    running: "Sedang berjalan...",
    done: "Selesai",
    sections: {
      general: "Umum",
      generalDescription:
        "Kelola status tugas kampanye email dan mode simulasinya.",
      schedule: "Jadwal",
      scheduleDescription: "Atur jadwal cron untuk pengiriman email.",
      processing: "Pemrosesan",
      processingDescription:
        "Tentukan berapa banyak prospek dan email yang diproses sekali jalan.",
      advanced: "Lanjutan",
      advancedDescription: "Atur prioritas, batas waktu, dan percobaan ulang.",
    },
  },
};
