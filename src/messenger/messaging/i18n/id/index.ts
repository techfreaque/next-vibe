import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Perpesanan",
  tag: "messaging",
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
      twilio: "Twilio",
      awsSns: "AWS SNS",
      messagebird: "MessageBird",
      http: "HTTP",
      whatsappBusiness: "WhatsApp Business",
      telegramBot: "Bot Telegram",
    },
    accountStatus: {
      active: "Aktif",
      inactive: "Nonaktif",
      error: "Kesalahan",
      testing: "Dalam pengujian",
    },
  },
  send: {
    errors: {
      accountNotFound: "Akun perpesanan {{accountId}} tidak ditemukan",
      sendFailed: "Gagal mengirim pesan",
      unexpected:
        "Terjadi kesalahan tak terduga saat mengirim pesan: {{error}}",
    },
  },
};
