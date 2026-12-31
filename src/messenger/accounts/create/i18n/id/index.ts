import { regionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    messaging: "Pesan",
  },
  countries: {
    ...regionalCountryNames("id"),
    global: "Global",
    de: "Jerman",
    pl: "Polandia",
    fr: "Prancis",
    us: "Amerika Serikat",
  },
  languages: {
    it: "Italia",
    es: "Spanyol",
    sk: "Slovakia",
    hi: "Hindi",
    pt: "Portugis",
    id: "Bahasa Indonesia",
    en: "Inggris",
    de: "Jerman",
    pl: "Polandia",
    fr: "Prancis",
  },
  title: "Buat akun messenger",
  titleShort: "Akun baru",
  description: "Buat akun messenger baru",

  enums: {
    campaignType: {
      leadCampaign: "Kampanye prospek",
      newsletter: "Buletin",
      signupNurture: "Pendampingan pendaftaran",
      retention: "Retensi",
      winback: "Aktivasi ulang",
      transactional: "Transaksional",
      notification: "Notifikasi",
      system: "Sistem",
    },
    emailJourneyVariant: {
      uncensoredConvert: "Konversi tanpa sensor",
      sideHustle: "Usaha sampingan",
      quietRecommendation: "Rekomendasi halus",
      signupNurture: "Pendampingan pendaftaran",
      retention: "Retensi",
      winback: "Aktivasi ulang",
      newsletterMay2026: "Buletin Mei 2026",
      newsletterNov2026: "Buletin November 2026",
    },
    emailCampaignStage: {
      notStarted: "Belum dimulai",
      initial: "Awal",
      followup1: "Tindak lanjut 1",
      followup2: "Tindak lanjut 2",
      followup3: "Tindak lanjut 3",
      nurture: "Pembinaan",
      reactivation: "Reaktivasi",
    },
    channel: {
      email: "Email",
      sms: "SMS",
      whatsapp: "WhatsApp",
      telegram: "Telegram",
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
    status: {
      active: "Aktif",
      inactive: "Nonaktif",
      error: "Galat",
      testing: "Pengujian",
    },
    securityType: {
      none: "Tidak ada",
      tls: "TLS",
      ssl: "SSL",
      starttls: "STARTTLS",
    },
    imapAuthMethod: {
      plain: "Plain",
      oauth2: "OAuth2",
      xoauth2: "XOAUTH2",
    },
  },

  sections: {
    identity: "Identitas akun",
    identitySubtitle: "Nama dan pengaturan dasar akun ini",
    smtp: "SMTP keluar",
    smtpSubtitle: "Pengaturan server untuk mengirim email",
    api: "Kredensial API",
    apiSubtitle: "Kunci API dan token akses penyedia",
    apiSubtitleSms: "Kunci API penyedia dan ID pengirim",
    apiSubtitleWhatsapp: "Token API WhatsApp Business dan ID nomor telepon",
    apiSubtitleTelegram: "Masukkan token bot Telegram Anda dari @BotFather",
    apiTitleSms: "Kredensial penyedia SMS",
    apiTitleWhatsapp: "Kredensial WhatsApp Business",
    apiTitleTelegram: "Token bot",
    imap: "IMAP masuk",
    imapSubtitle:
      "Atur untuk menerima dan menyinkronkan email masuk (opsional)",
    routing: "Perutean email",
    routingSubtitle:
      "Tentukan kampanye dan alur email mana yang memakai akun ini",
    toggleHide: "Sembunyikan",
    toggleShow: "Tampilkan",
  },

  fields: {
    name: {
      label: "Nama akun",
      description: "Nama unik untuk akun ini",
      placeholder: "mis. SMTP Utama, Twilio SMS",
    },
    description: {
      label: "Deskripsi",
      description: "Deskripsi opsional",
      placeholder: "Jelaskan kegunaan akun ini",
    },
    channel: {
      label: "Saluran",
      description: "Saluran komunikasi",
    },
    provider: {
      label: "Penyedia",
      description: "Penyedia layanan untuk saluran ini",
    },
    status: {
      label: "Status",
      description: "Status akun",
    },
    priority: {
      label: "Prioritas",
      description: "Angka lebih besar = prioritas lebih tinggi",
    },
    isDefault: {
      label: "Akun bawaan",
      description: "Gunakan sebagai bawaan untuk saluran ini",
    },
    // SMTP outbound
    smtpHost: {
      label: "Host SMTP",
      description: "Nama host server SMTP",
      placeholder: "smtp.example.com",
    },
    smtpPort: {
      label: "Port SMTP",
      description: "Port server SMTP",
      placeholder: "587",
    },
    smtpSecurityType: {
      label: "Keamanan",
      description: "Jenis keamanan koneksi",
    },
    smtpUsername: {
      label: "Nama pengguna SMTP",
      description: "Nama pengguna autentikasi SMTP",
      placeholder: "user@example.com",
    },
    smtpPassword: {
      label: "Kata sandi SMTP",
      description: "Kata sandi autentikasi SMTP",
      placeholder: "••••••••",
    },
    smtpFromEmail: {
      label: "Email pengirim",
      description: "Alamat email pengirim",
      placeholder: "noreply@example.com",
    },
    smtpFromName: {
      label: "Nama pengirim",
      description: "Nama pengirim yang tampil di aplikasi email",
      placeholder: "Unbottled",
    },
    smtpConnectionTimeout: {
      label: "Batas waktu koneksi",
      description: "Batas waktu koneksi dalam milidetik",
    },
    smtpMaxConnections: {
      label: "Maks. koneksi",
      description: "Jumlah maksimum koneksi bersamaan",
    },
    smtpRateLimitPerHour: {
      label: "Batas pengiriman",
      description:
        "Jumlah email per jam yang diterima server dari login ini. Akun dengan login yang sama berbagi batas ini, dan angka terendah yang berlaku.",
    },
    // API credentials
    apiKey: {
      label: "Kunci API",
      description: "Kunci API untuk penyedia ini",
      placeholder: "re_xxxxxxxxxxxx",
    },
    apiToken: {
      label: "Token API",
      description: "Token API utama / account SID",
      placeholder: "ACxxxxxxxxxxxx",
    },
    apiSecret: {
      label: "Rahasia API",
      description: "Kredensial sekunder / token autentikasi",
      placeholder: "••••••••",
    },
    fromId: {
      label: "ID pengirim",
      description: "Nomor telepon, ID pengirim, atau token bot",
      placeholder: "+1234567890",
    },
    webhookUrl: {
      label: "URL webhook",
      description: "URL webhook untuk pesan masuk",
      placeholder: "https://example.com/webhook",
    },
    // IMAP inbound
    imapHost: {
      label: "Host IMAP",
      description: "Nama host server IMAP",
      placeholder: "imap.example.com",
    },
    imapPort: {
      label: "Port IMAP",
      description: "Port server IMAP",
      placeholder: "993",
    },
    imapSecure: {
      label: "IMAP TLS",
      description: "Gunakan TLS/SSL untuk IMAP",
    },
    imapUsername: {
      label: "Nama pengguna IMAP",
      description: "Nama pengguna autentikasi IMAP",
      placeholder: "user@example.com",
    },
    imapPassword: {
      label: "Kata sandi IMAP",
      description: "Kata sandi autentikasi IMAP",
      placeholder: "••••••••",
    },
    imapAuthMethod: {
      label: "Metode autentikasi IMAP",
      description: "Metode autentikasi IMAP",
    },
    imapSyncEnabled: {
      label: "Aktifkan sinkronisasi",
      description: "Aktifkan sinkronisasi IMAP otomatis",
    },
    imapSyncInterval: {
      label: "Interval sinkronisasi",
      description: "Interval sinkronisasi dalam detik",
    },
    imapMaxMessages: {
      label: "Maks. pesan",
      description: "Jumlah maksimum pesan yang disinkronkan per folder",
    },
    // Email routing
    campaignTypes: {
      label: "Jenis kampanye",
      description: "Jenis kampanye yang ditangani akun ini",
      placeholder: "Pilih jenis kampanye",
    },
    emailJourneyVariants: {
      label: "Varian alur email",
      description: "Varian alur pengiriman email",
      placeholder: "Pilih varian alur",
    },
    emailCampaignStages: {
      label: "Tahap kampanye",
      description: "Tahap dalam kampanye email",
      placeholder: "Pilih tahap",
    },
    countries: {
      label: "Negara",
      description: "Negara target",
      placeholder: "Pilih negara",
    },
    languages: {
      label: "Bahasa",
      description: "Bahasa target",
      placeholder: "Pilih bahasa",
    },
    isExactMatch: {
      label: "Cocok persis",
      description: "Wajibkan kecocokan negara dan bahasa secara persis",
    },
    weight: {
      label: "Bobot",
      description: "Bobot penyeimbangan beban",
    },
    isFailover: {
      label: "Failover",
      description: "Gunakan sebagai akun cadangan saat gangguan",
    },
    isSystem: {
      label: "Kotak surat platform",
      description:
        "Kotak surat operasional milik platform. Kredensial diambil dari env dan dikecualikan dari kampanye.",
    },
    failoverPriority: {
      label: "Prioritas failover",
      description: "Urutan prioritas akun cadangan",
    },
  },

  response: {
    account: {
      title: "Akun berhasil dibuat",
      description: "Detail akun messenger baru",
      id: "ID",
      name: "Nama",
      channel: "Saluran",
      provider: "Penyedia",
      status: "Status",
      smtpFromEmail: "Email pengirim",
      fromId: "ID pengirim",
      createdAt: "Dibuat",
      updatedAt: "Diperbarui",
    },
  },

  errors: {
    validation: {
      title: "Galat validasi",
      description: "Data akun tidak valid",
    },
    unauthorized: {
      title: "Tidak diizinkan",
      description: "Memerlukan akses admin",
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
      title: "Nama sudah digunakan",
      description: "Akun dengan nama ini sudah ada",
    },
    server: {
      title: "Galat server",
      description: "Gagal membuat akun",
      detail: "Pembuatan akun gagal: {{error}}",
    },
    networkError: {
      title: "Galat jaringan",
      description: "Komunikasi jaringan gagal",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum Anda simpan",
    },
    unknown: {
      title: "Galat tidak diketahui",
      description: "Terjadi kesalahan tak terduga",
    },
  },

  success: {
    title: "Akun berhasil dibuat",
    description: "Akun messenger berhasil dibuat",
  },
};
