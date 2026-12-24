import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Newsletter",
  tags: {
    newsletter: "Newsletter",
  },
  emailPlaceholder: "Digite seu e-mail",
  subscription: {
    unsubscribe: {
      title: "Cancelar assinatura",
      confirmButton: "Confirmar cancelamento",
      success: "Sua assinatura foi cancelada",
      error: "Não foi possível cancelar a assinatura",
    },
  },
  unsubscribe: {
    page: {
      title: "Cancelar assinatura",
      description:
        "Para parar de receber a newsletter, digite seu e-mail e clique em Cancelar assinatura. Você sai da lista na hora e pode voltar quando quiser.",
      subtitle: "Gerencie sua assinatura da newsletter",
      emailProvided: {
        title: "Confirmar cancelamento",
        description:
          "Confirme o cancelamento com um clique para parar de receber a newsletter neste e-mail. Se mudar de ideia, você pode assinar de novo.",
      },
      unsubscribeButton: "Cancelar assinatura",
      unsubscribing: "Cancelando assinatura...",
      status: {
        subscribed: "Este e-mail recebe a nossa newsletter.",
        notSubscribed: "Este e-mail está fora da nossa lista.",
      },
      subscribeText: "Mudou de ideia?",
      subscribeLink: "Assinar de novo",
      info: {
        title: "O que acontece agora",
        description: "Veja o que muda quando você cancela a assinatura.",
        immediate: {
          title: "Na hora.",
          description: "Você para de receber a newsletter na hora.",
        },
        resubscribe: {
          title: "Pode voltar.",
          description:
            "Se mudar de ideia, você pode assinar de novo quando quiser.",
        },
      },
      alternatives: {
        title: "Antes de sair",
        description: "Você também pode escolher uma destas opções.",
        subscribe: "Mudar a frequência dos e-mails",
        contact: "Dizer o que podemos corrigir",
      },
    },
  },
  email: {
    label: "E-mail",
    description: "Endereço de e-mail a retirar da lista da newsletter",
    placeholder: "user@example.com",
    unsubscribe: {
      title: "O cancelamento da sua inscrição na newsletter foi confirmado",
      preview: "Sua assinatura da nossa newsletter foi cancelada",
      greeting: "Olá",
      confirmation:
        "Seu endereço de e-mail {{email}} foi removido da nossa newsletter. Você não receberá mais newsletters nossas.",
      resubscribe_info:
        "Quer receber novidades do unbottled.ai de novo mais tarde? Você pode se inscrever na newsletter novamente a qualquer momento.",
      resubscribe_button: "Inscrever-se na newsletter novamente",
      support_message:
        "Se tiver alguma dúvida, fale com nossa equipe de suporte.",
      subject:
        "O cancelamento da sua inscrição na newsletter do unbottled.ai foi confirmado",
      admin_unsubscribe_notification: {
        title: "Aviso de cancelamento da newsletter",
        preview: "Uma pessoa saiu da lista da newsletter",
        message: "Uma pessoa saiu da lista da newsletter",
        email: "E-mail",
        date: "Data",
        view_dashboard: "Ver painel",
        subject: "Cancelamento da newsletter: aviso para administradores",
      },
    },
  },
  response: {
    success: "Assinatura da newsletter cancelada",
    message: "Mensagem de confirmação",
  },
  errors: {
    email_generation_failed: "Não foi possível gerar o e-mail",
    internal: {
      title: "Erro interno",
      description:
        "Não foi possível processar o cancelamento da sua assinatura",
      detail: "Falha no cancelamento da assinatura: {{error}}",
    },
  },
  post: {
    title: "Cancelar assinatura da newsletter",
    titleShort: "Cancelar assinatura",
    description: "Pare de receber novidades da newsletter",
    form: {
      title: "Cancelar assinatura da newsletter",
      description: "Informe seu e-mail para sair da lista da nossa newsletter",
    },
    response: {
      title: "Resposta do cancelamento",
      description: "Confirmação de cancelamento da assinatura da newsletter",
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "É preciso entrar na conta",
      },
      validation: {
        title: "Erro de validação",
        description: "O endereço de e-mail informado é inválido",
      },
      internal: {
        title: "Erro interno",
        description:
          "Não foi possível processar o cancelamento da sua assinatura",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso negado",
      },
    },
    success: {
      title: "Assinatura cancelada",
      description: "Você saiu da lista da nossa newsletter",
    },
  },
  oneClick: {
    tag: "Cancelamento com um clique",
    post: {
      title: "Cancelamento com um clique",
      titleShort: "Cancelar assinatura",
      description:
        "Cancele a assinatura pelo link assinado no cabeçalho do e-mail (RFC 8058)",
      container: {
        title: "Cancelamento com um clique",
        description:
          "Provedores de e-mail chamam este recurso. O token assinado autoriza o cancelamento.",
      },
      token: {
        label: "Token",
        description: "Token assinado de cancelamento enviado no e-mail",
      },
      errors: {
        invalidToken: {
          title: "Link inválido",
          description: "Este link de cancelamento é inválido.",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível cancelar a assinatura. Tente de novo.",
        },
        validation: {
          title: "Erro de validação",
          description: "Formato do token inválido",
        },
      },
      success: {
        title: "Assinatura cancelada",
        description: "Você saiu da lista.",
      },
    },
  },
  sync: {
    failed: "Falha ao sincronizar cancelamentos da newsletter",
    error: "Erro de sincronização dos cancelamentos da newsletter",
    tag: "Sincronização da newsletter",
    post: {
      title: "Sincronizar cancelamentos da newsletter",
      description:
        "Atualize o status dos leads que cancelaram a assinatura da newsletter",
      container: {
        title: "Configuração da sincronização de cancelamentos",
        description: "Defina os parâmetros de sincronização dos cancelamentos",
      },
      fields: {
        batchSize: {
          label: "Tamanho do lote",
          description: "Quantidade de registros a processar por lote",
        },
        dryRun: {
          label: "Simulação",
          description: "Execute sem fazer alterações",
        },
      },
      response: {
        leadsProcessed: "Leads processados",
        leadsUpdated: "Leads atualizados",
        executionTimeMs: "Tempo de execução (ms)",
      },
      errors: {
        unauthorized: {
          title: "Acesso não autorizado",
          description: "É preciso entrar na conta",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso negado",
        },
        server: {
          title: "Erro no servidor",
          description: "Ocorreu um erro ao sincronizar os cancelamentos",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro desconhecido",
        },
        validation: {
          title: "Erro de validação",
          description: "Parâmetros da solicitação inválidos",
        },
      },
      success: {
        title: "Sincronização concluída",
        description: "Cancelamentos da newsletter sincronizados",
      },
    },
  },
  emailTemplates: {
    unsubscribe: {
      name: "E-mail de cancelamento da newsletter",
      description:
        "E-mail que confirma o cancelamento da assinatura da newsletter",
      category: "newsletter",
      preview: {
        email: {
          label: "E-mail",
          description: "Endereço de e-mail a retirar da lista",
        },
      },
    },
  },
  sms: {
    confirmation: {
      message:
        "Você saiu da lista da newsletter do {{appName}}. Se foi por engano, acesse nosso site para assinar de novo.",
    },
    admin_notification: {
      message: "Cancelamento da newsletter: {{email}} saiu da lista.",
    },
    errors: {
      confirmation_failed: {
        title: "Falha na confirmação por SMS",
        description:
          "Não foi possível enviar o SMS de confirmação do cancelamento",
      },
      admin_notification_failed: {
        title: "Falha no aviso por SMS ao administrador",
        description: "Não foi possível enviar o aviso por SMS ao administrador",
      },
    },
  },
};
