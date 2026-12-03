/**
 * Traduções em português do Brasil para o endpoint unificado de envio de mensagens
 */

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Enviar mensagem",
  titleShort: "Enviar mensagem",
  description:
    "Envie uma mensagem por qualquer canal (e-mail, SMS, WhatsApp, Telegram)",
  category: "Mensagens",
  tag: "Enviar",

  container: {
    title: "Enviar mensagem",
    description: "Envie por uma conta de mensagens configurada",
  },

  accountId: {
    label: "Conta de mensagens",
    description: "Conta usada para o envio",
    placeholder: "Selecione o UUID da conta",
  },
  to: {
    label: "Destinatário",
    description: "Endereço de e-mail, número de telefone ou ID do chat",
    placeholder: "usuario@exemplo.com ou +5511999991234",
  },
  toName: {
    label: "Nome do destinatário",
    description: "Nome de exibição do destinatário (opcional)",
    placeholder: "João Silva",
  },
  subject: {
    label: "Assunto",
    description:
      "Assunto da mensagem (apenas e-mail, opcional nos outros canais)",
    placeholder: "Digite o assunto...",
  },
  text: {
    label: "Mensagem",
    description:
      "Texto simples usado em SMS, WhatsApp e Telegram, e como alternativa no e-mail",
    placeholder: "Digite sua mensagem...",
  },
  html: {
    label: "Conteúdo HTML",
    description:
      "Corpo em HTML (apenas e-mail, opcional; usa o texto simples se ficar vazio)",
    placeholder: "<p>Digite o conteúdo em HTML do e-mail...</p>",
  },
  senderName: {
    label: "Nome do remetente",
    description: "Nome de exibição do remetente (apenas e-mail, opcional)",
    placeholder: "Sua empresa",
  },
  replyTo: {
    label: "Responder para",
    description: "Endereço de resposta (apenas e-mail, opcional)",
    placeholder: "suporte@exemplo.com",
  },
  leadId: {
    label: "ID do lead",
    description: "Lead associado para rastreamento (opcional)",
    placeholder: "UUID",
  },
  campaignId: {
    label: "ID da campanha",
    description: "Campanha associada para rastreamento (opcional)",
    placeholder: "UUID",
  },

  response: {
    title: "Resultado do envio",
    description: "Resultado da operação de envio",
    messageId: { label: "ID da mensagem" },
    accountName: { label: "Conta" },
    channel: { label: "Canal" },
    provider: { label: "Provedor" },
    sentAt: { label: "Enviado em" },
  },

  errors: {
    validation: {
      title: "Erro de validação",
      description: "Confira os dados informados e tente novamente",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Você não tem permissão para enviar mensagens",
    },
    server: {
      title: "Erro no servidor",
      description: "Ocorreu um erro interno ao enviar a mensagem",
      detail: "Falha no envio: {{error}}",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado",
    },
    forbidden: {
      title: "Acesso negado",
      description: "O acesso a este recurso foi negado",
    },
    network: {
      title: "Erro de conexão",
      description: "Ocorreu um erro de rede ao enviar a mensagem",
    },
    notFound: {
      title: "Conta não encontrada",
      description: "A conta de mensagens informada não foi encontrada",
    },
    conflict: {
      title: "Conflito",
      description: "A solicitação conflita com dados existentes",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações que ainda não foram salvas",
    },
  },

  success: {
    title: "Mensagem enviada",
    description: "Sua mensagem foi enviada com sucesso",
  },
};
