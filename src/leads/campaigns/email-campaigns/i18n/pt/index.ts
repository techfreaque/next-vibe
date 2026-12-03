import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Gestão de campanhas",
  tag: "Campanhas de e-mail",
  task: {
    description:
      "Envia campanhas automáticas por e-mail aos leads conforme a etapa e o momento programado",
  },
  errors: {
    unauthorized: {
      title: "Não autorizado",
      description: "Autenticação obrigatória",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Acesso negado",
    },
    validation: {
      title: "Erro de validação",
      description: "Parâmetros da solicitação inválidos",
    },
    server: {
      title: "Erro no servidor",
      description: "Ocorreu um erro interno no servidor",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro desconhecido",
    },
    network: {
      title: "Erro de rede",
      description: "Ocorreu um erro de rede",
    },
    notFound: {
      title: "Não encontrado",
      description: "Recurso não encontrado",
    },
    conflict: {
      title: "Conflito",
      description: "Houve um conflito de dados",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas",
    },
  },
  post: {
    title: "Campanhas de e-mail",
    titleShort: "Enviar campanhas",
    description: "Processa campanhas de e-mail para leads",
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      forbidden: { title: "Acesso negado", description: "Acesso negado" },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Houve um conflito de dados",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
    },
    fields: {
      batchSize: {
        label: "Tamanho do lote",
        description: "Quantidade de leads por lote",
      },
      maxEmailsPerRun: {
        label: "Limite de e-mails por execução",
        description: "Número máximo de e-mails enviados por execução",
      },
      dryRun: {
        label: "Simulação",
        description: "Simula a execução sem enviar e-mails",
      },
    },
    response: {
      emailsScheduled: "E-mails agendados",
      emailsSent: "E-mails enviados",
      emailsFailed: "Falhas de envio",
      leadsProcessed: "Leads processados",
    },
    success: {
      title: "Sucesso",
      description: "Operação concluída",
    },
  },
  get: {
    title: "Consultar configurações de campanhas de e-mail",
    titleShort: "Configurações de campanhas de e-mail",
    description:
      "Consulta as configurações da tarefa em segundo plano que envia campanhas de e-mail",
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      forbidden: { title: "Acesso negado", description: "Acesso negado" },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Houve um conflito de dados",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
    },
    response: {
      enabled: "Ativado",
      dryRun: "Modo de simulação",
      batchSize: "Tamanho do lote",
      maxEmailsPerRun: "Limite de e-mails por execução",
      schedule: "Agendamento",
      priority: "Prioridade",
      timeout: "Limite de tempo",
      retries: "Novas tentativas",
      retryDelay: "Intervalo entre tentativas",
    },
    success: {
      title: "Configurações consultadas",
      description: "As configurações das campanhas de e-mail foram consultadas",
    },
  },
  put: {
    title: "Configurações de campanhas de e-mail",
    description:
      "Atualiza as configurações da tarefa em segundo plano que envia campanhas de e-mail",
    enabled: {
      label: "Ativado",
      description:
        "Ative ou desative a tarefa em segundo plano que envia campanhas de e-mail",
    },
    dryRun: {
      label: "Modo de simulação",
      description: "Processa os e-mails sem enviá-los",
    },
    batchSize: {
      label: "Tamanho do lote",
      description: "Quantidade de leads por lote (1 a 100)",
    },
    maxEmailsPerRun: {
      label: "Limite de e-mails por execução",
      description: "Máximo de e-mails por execução em segundo plano (1 a 1000)",
    },
    schedule: {
      label: "Agendamento",
      description:
        "Expressão cron que define quando enviar campanhas de e-mail",
    },
    priority: {
      label: "Prioridade",
      description: "Nível de prioridade da tarefa",
    },
    timeout: {
      label: "Limite de tempo (ms)",
      description: "Tempo máximo de execução em milissegundos",
    },
    retries: {
      label: "Novas tentativas",
      description: "Quantas vezes repetir a execução em caso de falha",
    },
    retryDelay: {
      label: "Intervalo entre tentativas (ms)",
      description: "Tempo de espera entre tentativas, em milissegundos",
    },
    success: {
      title: "Configurações salvas",
      description: "As configurações das campanhas de e-mail foram salvas",
    },
  },
  priority: {
    critical: "Crítica",
    high: "Alta",
    medium: "Média",
    low: "Baixa",
    background: "Segundo plano",
  },
  widget: {
    title: "Configurações das campanhas de e-mail",
    titleSaved: "Configurações salvas",
    saving: "Salvando…",
    save: "Salvar configurações",
    guidanceTitle: "Configurar o envio de campanhas de e-mail",
    guidanceDescription:
      "Ative ou desative a tarefa agendada de campanhas e defina horários, tamanho dos lotes e opções de execução.",
    runButton: "Executar agora",
    running: "Executando…",
    done: "Concluído",
    sections: {
      general: "Geral",
      generalDescription:
        "Ative o envio de campanhas e, se precisar, o modo de simulação.",
      schedule: "Agendamento",
      scheduleDescription: "Defina no cron quando enviar os e-mails.",
      processing: "Processamento",
      processingDescription:
        "Defina quantos leads e e-mails processar por execução.",
      advanced: "Avançado",
      advancedDescription:
        "Defina a prioridade, o limite de tempo e as tentativas em caso de falha.",
    },
  },
};
