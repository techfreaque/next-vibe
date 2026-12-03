import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Akun pengiriman pesan",
  tag: "messenger-accounts",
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
      degraded: "Kinerja menurun",
      unhealthy: "Bermasalah",
      unknown: "Tidak diketahui",
    },
    healthStatusFilter: {
      any: "Semua kondisi",
    },
    securityType: {
      none: "Tanpa enkripsi",
      tls: "TLS",
      ssl: "SSL",
      starttls: "STARTTLS",
    },
    imapAuthMethod: {
      plain: "Plain",
      oauth2: "OAuth2",
      xoauth2: "XOAUTH2",
    },
    sortField: {
      name: "Nama",
      channel: "Kanal",
      provider: "Penyedia",
      status: "Status",
      priority: "Prioritas",
      messagesSentTotal: "Pesan terkirim",
      lastUsedAt: "Terakhir dipakai",
      createdAt: "Dibuat pada",
    },
    sortOrder: {
      asc: "Menaik",
      desc: "Menurun",
    },
    campaignType: {
      leadCampaign: "Kampanye prospek",
      newsletter: "Buletin",
      signupNurture: "Tindak lanjut pendaftaran",
      retention: "Pertahankan pengguna",
      winback: "Ajak pengguna kembali",
      transactional: "Transaksional",
      notification: "Notifikasi",
      system: "Sistem",
    },
    campaignTypeFilter: {
      all: "Semua kampanye",
    },
    loadBalancingStrategy: {
      roundRobin: "Giliran bergantian",
      weighted: "Berbobot",
      priority: "Prioritas",
      leastUsed: "Paling jarang dipakai",
    },
  },
};
