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
    subject: "Migre seu plano da {{appName}} até {{deadline}}",
    subjectPastDue: "A renovação da {{appName}} falhou. Migre seu plano agora",
    subjectNoDate: "Migre seu plano da {{appName}} para mantê-lo ativo",
    previewText:
      "Os pagamentos por cartão pararam. Migre seu plano {{planName}} em um clique e mantenha seus créditos.",
    headline: "Migre seu plano para continuar usando.",
    greeting: "Oi, {{privateName}},",
    intro:
      "A processadora parou de aceitar nossos pagamentos por cartão. Migre seu plano {{planName}} em um clique até {{deadline}}. Se preferir encerrar o plano, seus créditos ficam na conta.",
    introPastDue:
      "A processadora parou de aceitar nossos pagamentos por cartão e a última renovação falhou. Migre seu plano {{planName}} agora para reativá-lo. Seus créditos ficam na conta.",
    introNoDate:
      "A processadora parou de aceitar nossos pagamentos por cartão. Migre seu plano {{planName}} antes do fim do período pago para mantê-lo ativo. Seus créditos ficam na conta.",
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
      "O plano e o preço continuam os mesmos. Os dias já pagos são mantidos, sem cobrança em duplicidade, e seus créditos ficam na conta.",
    stance: "Vamos continuar oferecendo uma IA que responde livremente.",
    help: "Dúvidas? Responda a este e-mail. Uma pessoa lê todas as mensagens.",
    signoff: "Obrigado por estar com a gente,\nEquipe {{appName}}",
  },
};
