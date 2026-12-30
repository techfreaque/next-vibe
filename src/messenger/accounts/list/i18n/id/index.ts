import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    messaging: "Pesan",
  },
  title: "Akun pengiriman pesan",
  titleShort: "Akun",
  description: "Lihat semua akun pengiriman pesan dari semua kanal",

  fields: {
    channel: {
      label: "Kanal",
      description: "Saring menurut kanal",
    },
    provider: {
      label: "Penyedia",
      description: "Saring menurut penyedia",
    },
    status: {
      label: "Status",
      description: "Saring menurut status akun",
    },
    search: {
      label: "Cari",
      description: "Cari berdasarkan nama atau deskripsi",
      placeholder: "Cari akun…",
    },
    page: {
      label: "Halaman",
      description: "Nomor halaman yang akan ditampilkan",
    },
    limit: {
      label: "Batas",
      description: "Jumlah akun per halaman",
    },
    sortBy: {
      label: "Urutkan menurut",
      description: "Pilih kolom untuk mengurutkan akun",
    },
    sortOrder: {
      label: "Arah pengurutan",
      description: "Urutkan secara menaik atau menurun",
    },
  },

  response: {
    account: {
      title: "Akun",
      description: "Detail akun pengiriman pesan",
      id: "ID",
      name: "Nama",
      channel: "Kanal",
      provider: "Penyedia",
      status: "Status",
      healthStatus: "Kondisi",
      priority: "Prioritas",
      messagesSentTotal: "Pesan terkirim",
      lastUsedAt: "Terakhir digunakan",
      createdAt: "Dibuat",
      isDefault: "Bawaan",
      smtpFromEmail: "Email pengirim",
      fromId: "ID pengirim",
    },
    pagination: {
      title: "Paginasi",
      description: "Informasi halaman",
      page: "Halaman",
      limit: "Per halaman",
      total: "Total",
      totalPages: "Jumlah halaman",
    },
  },

  widget: {
    pickerTitle: "Pilih kotak surat",
    pickerSearch: "Cari kotak surat berdasarkan nama atau alamat",
    pickerEmpty: "Tidak ada kotak surat yang cocok",
    create: "Tambah akun",
    graphs: "Graf",
    refresh: "Muat ulang",
    emptyState: "Belum ada akun pengiriman pesan",
    searchPlaceholder: "Cari akun…",
    deleteConfirm: "Hapus akun ini?",
    deleteConfirmYes: "Hapus",
    deleteConfirmNo: "Batal",
  },

  errors: {
    validation: {
      title: "Kesalahan validasi",
      description: "Parameter filter tidak valid",
    },
    unauthorized: {
      title: "Akses tidak sah",
      description: "Perlu akses admin",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Akses ditolak",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Data tidak ditemukan",
    },
    conflict: {
      title: "Konflik",
      description: "Terjadi konflik data",
    },
    server: {
      title: "Kesalahan server",
      description: "Gagal mengambil daftar akun",
      detail: "Akun gagal dimuat: {{error}}",
    },
    networkError: {
      title: "Gangguan jaringan",
      description: "Komunikasi jaringan gagal",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan tak terduga",
    },
  },

  success: {
    title: "Daftar akun dimuat",
    description: "Daftar akun pengiriman pesan berhasil dimuat",
  },

  enums: {
    channel: {
      email: "Email",
      sms: "SMS",
      whatsapp: "WhatsApp",
      telegram: "Telegram",
    },
    channelFilter: {
      any: "Semua kanal",
    },
    provider: {
      smtp: "SMTP",
      resend: "Resend",
      ses: "Amazon SES",
      mailgun: "Mailgun",
      sendgrid: "SendGrid",
      mailjet: "Mailjet",
      postmark: "Postmark",
      twilio: "Twilio",
      awsSns: "AWS SNS",
      messagebird: "MessageBird",
      http: "HTTP",
      whatsappBusiness: "WhatsApp Business",
      telegramBot: "Telegram Bot",
    },
    providerFilter: {
      any: "Semua penyedia",
    },
    status: {
      active: "Aktif",
      inactive: "Nonaktif",
      error: "Kesalahan",
      testing: "Sedang diuji",
    },
    statusFilter: {
      any: "Semua status",
    },
    healthStatus: {
      healthy: "Normal",
      degraded: "Terganggu",
      unhealthy: "Bermasalah",
      unknown: "Tidak diketahui",
    },
    healthStatusFilter: {
      any: "Semua",
    },
    sortField: {
      name: "Nama",
      channel: "Kanal",
      provider: "Penyedia",
      status: "Status",
      priority: "Prioritas",
      messagesSentTotal: "Pesan terkirim",
      lastUsedAt: "Terakhir digunakan",
      createdAt: "Dibuat",
    },
    sortOrder: {
      asc: "Menaik",
      desc: "Menurun",
    },
  },
};
