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
      "Importante sobre seu plano {{planName}}: troque a processadora de pagamentos",
    subjectPastDue:
      "Importante sobre seu plano {{planName}}: a renovação falhou, troque a processadora de pagamentos",
    subjectNoDate:
      "Importante sobre seu plano {{planName}}: troque a processadora de pagamentos",
    previewText:
      "Seu plano {{planName}} continua se você trocar a processadora de pagamentos. Seus créditos ficam na conta.",
    previewTextPastDue:
      "Pague pela nova processadora e seu plano {{planName}} volta na hora.",
    headline: "Troque a processadora de pagamentos e mantenha seu plano",
    greeting: "Oi, {{privateName}},",
    intro:
      "Nossa processadora de pagamentos por cartão não processa mais pagamentos do {{appName}}. Para manter seu plano {{planName}}, passe para a nova processadora até {{deadline}}. Até lá, o período já pago segue normalmente. Sem a troca, o plano termina em {{deadline}}. Seus créditos ficam na conta.",
    introPastDue:
      "Nossa processadora de pagamentos por cartão não processa mais pagamentos do {{appName}}, por isso sua última renovação falhou. Troque a processadora agora para manter seu plano {{planName}}. Caso contrário, ele termina.",
    introNoDate:
      "Nossa processadora de pagamentos por cartão não processa mais pagamentos do {{appName}}. Passe para a nova processadora para manter seu plano {{planName}}. Sem a troca, ele termina com o período pago. Seus créditos ficam na conta.",
    carry:
      "Na troca, entra mais um mês do seu plano por {{amount}}, cobrado quando você confirma o pagamento. Ele é somado depois do período já pago, então seu plano segue até {{newEnd}}. Você nunca paga duas vezes pelo mesmo período.",
    carryYear:
      "Na troca, entra mais um ano do seu plano por {{amount}}, cobrado quando você confirma o pagamento. Ele é somado depois do período já pago, então seu plano segue até {{newEnd}}. Você nunca paga duas vezes pelo mesmo período.",
    carryNoDate:
      "Na troca, entra mais um mês do seu plano por {{amount}}, cobrado quando você confirma o pagamento. Ele é somado depois do período já pago. Você nunca paga duas vezes pelo mesmo período.",
    carryNoDateYear:
      "Na troca, entra mais um ano do seu plano por {{amount}}, cobrado quando você confirma o pagamento. Ele é somado depois do período já pago. Você nunca paga duas vezes pelo mesmo período.",
    carryPastDue:
      "Na troca, {{amount}} são cobrados por um mês, e seu plano vale um mês inteiro a partir desse dia.",
    carryPastDueYear:
      "Na troca, {{amount}} são cobrados por um ano, e seu plano vale um ano inteiro a partir desse dia.",
    cta: "Trocar a processadora e manter meu plano",
    methods: "Você pode escolher entre cartão e cripto.",
    reassurance:
      "Mesmo plano, mesmo preço. Os dias já pagos são aproveitados por completo. Seus créditos ficam na conta.",
    reassurancePastDue:
      "Mesmo plano, mesmo preço. Os créditos do novo mês entram assim que o pagamento é confirmado.",
    help: "Dúvidas? É só responder a este e-mail. Nossa equipe de suporte ajuda você pessoalmente.",
    signoff:
      "Pedimos desculpas pelo trabalho extra e agradecemos a compreensão.\nEquipe {{appName}}",
  },
};
