import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pagamentos",
  tag: "Aviso de migração de plano",

  post: {
    title: "Aviso de migração de plano",
    titleShort: "Migração de plano",
    description:
      "E-mail único para cada assinante com cartão: migrar o plano para o novo provedor de pagamentos. A simulação lista os destinatários e gera uma prévia. A execução real envia uma vez para cada usuário e recusa rodar até o novo provedor estar no ar.",
    container: {
      title: "Aviso de migração de plano",
      description:
        "Assinantes com cartão (ativos, em teste, em atraso, encerrando no fim do período) que ainda não receberam o e-mail",
    },
    fields: {
      dryRun: {
        label: "Simulação",
        description:
          "Lista os destinatários e gera uma prévia. Não envia nada.",
      },
      reminder: {
        label: "Lembrete de renovação",
        description:
          "Envia acompanhamento até 72 horas antes da renovação ou durante o prazo de carência do pagamento.",
      },
      batchSize: {
        label: "Tamanho do lote",
        description:
          "Máximo de e-mails enviados nesta execução (também limitado pela cota por hora)",
      },
      hourlyCap: {
        label: "Limite por hora",
        description:
          "Máximo de e-mails da plataforma por hora, somando todos os envios (o limite da caixa é 500)",
      },
      previewLocale: {
        label: "Idioma da prévia",
        description: "Renderizar o e-mail neste idioma",
      },
      testRecipient: {
        label: "Destinatário de teste",
        description:
          "Envia o e-mail real somente para este endereço. Ignora a checagem de produção e não marca ninguém como notificado.",
      },
    },
    response: {
      providerLive: "Novo provedor no ar",
      targetProvider: "Novo provedor",
      totalRecipients: "Assinantes com cartão",
      alreadyNotified: "Já notificados",
      pending: "Faltam notificar",
      planNotSupported: "Plano não vendido pelo novo provedor (ignorado)",
      hourlyBudget: "Cota restante na hora",
      sent: "Enviados",
      failed: "Falharam",
      byLocale: "Por idioma",
      locale: "Idioma",
      count: "Quantidade",
      recipients: "Destinatários desta execução",
      userId: "Usuário",
      email: "E-mail",
      status: "Status",
      deadline: "Prazo",
      testSentTo: "Teste enviado para",
      previewSubject: "Assunto da prévia",
      previewHtml: "HTML da prévia",
    },
    widget: {
      dryRunBadge: "Simulação",
      liveBadge: "Envio real",
      notLive:
        "O novo provedor ainda não está no ar. O envio real é bloqueado.",
      run: "Executar",
      noRecipients: "Não resta ninguém para notificar.",
    },
    errors: {
      reminderDisabled:
        "Ative SUBSCRIPTION_SWITCH_REMINDER_EMAIL_ENABLED depois de revisar o e-mail de teste.",
      notLive: {
        title: "Novo provedor fora do ar",
        description:
          "Defina SUBSCRIPTION_SWITCH_PROVIDER e SUBSCRIPTION_SWITCH_ENABLED=true e confirme se o provedor já aceita pagamentos antes de enviar.",
      },
      validation: {
        title: "Solicitação inválida",
        description: "Verifique os campos e tente de novo.",
      },
      unauthorized: {
        title: "É preciso entrar",
        description: "Somente administradores.",
      },
      forbidden: {
        title: "Não permitido",
        description: "Somente administradores.",
      },
      server: {
        title: "Falha na execução",
        description: "O envio do aviso falhou. Verifique os logs.",
      },
      unknown: {
        title: "Erro inesperado",
        description: "Algo inesperado aconteceu.",
      },
    },
    success: {
      title: "Envio do aviso concluído",
      description: "Veja as contagens abaixo.",
    },
  },

  emailTemplate: {
    name: "Aviso de migração de plano",
    description:
      "E-mail único pedindo aos assinantes com cartão para migrarem o plano para o novo provedor de pagamentos",
    category: "Assinaturas",
    preview: {
      privateName: {
        label: "Nome",
        description: "Primeiro nome do assinante",
      },
      planName: {
        label: "Plano",
        description: "Nome do plano",
      },
      deadline: {
        label: "Prazo",
        description: "Último dia do período pago",
      },
    },
  },

  email: {
    subject:
      "Livre demais para a nossa processadora de cartões. Migre seu plano até {{deadline}}",
    subjectPastDue:
      "Livre demais para a nossa processadora de cartões. Migre seu plano agora",
    subjectNoDate:
      "Livre demais para a nossa processadora de cartões. Migre seu plano para mantê-lo",
    previewText:
      "Sem pressa e sem perder nada. Cartão ou cripto, em um clique.",
    headline: "Livre demais para as regras deles. Na medida certa para você.",
    greeting: "Oi, {{privateName}},",
    intro:
      "Nossa processadora de cartões decidiu que uma IA que responde livremente não se encaixa nas regras dela, então os pagamentos por cartão foram interrompidos. Seu plano {{planName}} segue ativo até {{deadline}}. Sem pressa: migre quando quiser antes dessa data.",
    introPastDue:
      "Nossa processadora de cartões decidiu que uma IA que responde livremente não se encaixa nas regras dela, então a última renovação do seu plano {{planName}} não foi processada. Migre seu plano agora para mantê-lo ativo.",
    introNoDate:
      "Nossa processadora de cartões decidiu que uma IA que responde livremente não se encaixa nas regras dela, então os pagamentos por cartão do seu plano {{planName}} foram interrompidos. Sem pressa: migre quando quiser antes do fim do seu período pago.",
    carry:
      "A migração cobra um mês inteiro agora, mesmo se você acabou de pagar. Você não perde nada: esse mês é somado depois que o período atual terminar, então seu plano segue até {{newEnd}}.",
    carryYear:
      "A migração cobra um ano inteiro agora, mesmo se você acabou de pagar. Você não perde nada: esse ano é somado depois que o período atual terminar, então seu plano segue até {{newEnd}}.",
    carryNoDate:
      "A migração cobra um mês inteiro agora, mesmo se você acabou de pagar. Você não perde nada: esse mês é somado depois que o período atual terminar.",
    carryNoDateYear:
      "A migração cobra um ano inteiro agora, mesmo se você acabou de pagar. Você não perde nada: esse ano é somado depois que o período atual terminar.",
    carryPastDue:
      "A migração cobra um mês agora, e seu plano fica ativo por um mês inteiro a partir dessa data.",
    carryPastDueYear:
      "A migração cobra um ano agora, e seu plano fica ativo por um ano inteiro a partir dessa data.",
    cta: "Migrar meu plano",
    methods: "Cartão ou cripto: você escolhe na próxima etapa.",
    reassurance:
      "Mesmo plano, mesmo preço. Seu plano antigo no cartão nunca mais vai cobrar você, e todos os seus créditos continuam seus.",
    stance:
      "A gente troca de processadora antes de censurar uma única resposta.",
    help: "Dúvidas? Responda a este e-mail. Uma pessoa lê todas as mensagens.",
    signoff: "Obrigado por estar com a gente,\nEquipe {{appName}}",
  },
};
