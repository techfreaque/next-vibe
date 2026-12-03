import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Mensagens",
  tag: "Mensagens",
  enums: {
    channel: {
      email: "E-mail",
      sms: "SMS",
      whatsapp: "WhatsApp",
      telegram: "Telegram",
    },
    channelFilter: {
      any: "Todos os canais",
    },
    provider: {
      twilio: "Twilio",
      awsSns: "AWS SNS",
      messagebird: "MessageBird",
      http: "HTTP",
      whatsappBusiness: "WhatsApp Business",
      telegramBot: "Bot do Telegram",
    },
    accountStatus: {
      active: "Ativa",
      inactive: "Inativa",
      error: "Erro",
      testing: "Em teste",
    },
  },
  send: {
    errors: {
      accountNotFound: "Conta de mensagens {{accountId}} não encontrada",
      sendFailed: "Não foi possível enviar a mensagem",
      unexpected: "Erro inesperado ao enviar a mensagem. Detalhes: {{error}}",
    },
  },
};
