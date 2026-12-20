import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Messaggistica",
  tag: "messaging",
  enums: {
    channel: {
      email: "Email",
      sms: "SMS",
      whatsapp: "WhatsApp",
      telegram: "Telegram",
    },
    channelFilter: {
      any: "Tutti i canali",
    },
    provider: {
      twilio: "Twilio",
      awsSns: "AWS SNS",
      messagebird: "MessageBird",
      http: "HTTP",
      whatsappBusiness: "WhatsApp Business",
      telegramBot: "Telegram Bot",
    },
    accountStatus: {
      active: "Attivo",
      inactive: "Inattivo",
      error: "Errore",
      testing: "In test",
    },
  },
  send: {
    errors: {
      accountNotFound: "Account di messaggistica {{accountId}} non trovato",
      sendFailed: "Impossibile inviare il messaggio",
      unexpected: "Errore imprevisto durante l'invio del messaggio: {{error}}",
    },
  },
};
