import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Mensajería",
  tag: "messaging",
  enums: {
    channel: {
      email: "Correo electrónico",
      sms: "SMS",
      whatsapp: "WhatsApp",
      telegram: "Telegram",
    },
    channelFilter: {
      any: "Todos los canales",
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
      active: "Activa",
      inactive: "Inactiva",
      error: "Error",
      testing: "En pruebas",
    },
  },
  send: {
    errors: {
      accountNotFound: "No se encontró la cuenta de mensajería {{accountId}}",
      sendFailed: "No se pudo enviar el mensaje",
      unexpected: "Error inesperado al enviar el mensaje: {{error}}",
    },
  },
};
