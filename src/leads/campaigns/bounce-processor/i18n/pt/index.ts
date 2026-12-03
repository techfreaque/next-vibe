import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Gestão de campanhas",
  tag: "Processamento de devoluções",
  task: {
    description:
      "Verifica a caixa de entrada IMAP em busca de avisos de devolução e muda o status dos leads para BOUNCED",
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
    title: "Processamento de devoluções",
    titleShort: "Processar devoluções",
    description: "Processa avisos de devolução de e-mails recebidos via IMAP",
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
        description: "Não foi possível processar as devoluções",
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
      dryRun: {
        label: "Simulação",
        description: "Simula a execução sem alterar os dados",
      },
      batchSize: {
        label: "Tamanho do lote",
        description: "Máximo de avisos de devolução por execução",
      },
    },
    response: {
      bouncesFound: "Devoluções encontradas",
      leadsUpdated: "Leads atualizados",
      campaignsCancelled: "Campanhas canceladas",
    },
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      label: "Salvar configurações",
      loadingText: "Salvando…",
    },
    success: {
      title: "Devoluções processadas",
      description: "Os avisos de devolução foram processados",
    },
  },
  get: {
    title: "Consultar configurações de devolução",
    titleShort: "Configurações de devolução",
    description:
      "Consulta as configurações da tarefa em segundo plano que processa devoluções",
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
      schedule: "Agendamento",
      priority: "Prioridade",
      timeout: "Limite de tempo",
      retries: "Novas tentativas",
      retryDelay: "Intervalo entre tentativas",
    },
    backButton: {
      label: "Voltar",
    },
    success: {
      title: "Configurações consultadas",
      description:
        "As configurações do processamento de devoluções foram consultadas",
    },
  },
  put: {
    title: "Configurações de devolução",
    description:
      "Atualiza as configurações da tarefa em segundo plano que processa devoluções",
    enabled: {
      label: "Ativado",
      description:
        "Ative ou desative a tarefa em segundo plano que processa devoluções",
    },
    dryRun: {
      label: "Modo de simulação",
      description: "Busca devoluções sem atualizar o status dos leads",
    },
    batchSize: {
      label: "Tamanho do lote",
      description: "Máximo de avisos de devolução por execução (1 a 500)",
    },
    schedule: {
      label: "Agendamento",
      description: "Expressão cron que define quando processar devoluções",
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
      description:
        "As configurações de processamento de devoluções foram salvas",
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
    title: "Configurações do processamento de devoluções",
    titleSaved: "Configurações salvas",
    saving: "Salvando…",
    save: "Salvar configurações",
    guidanceTitle: "Configurar o processamento de devoluções",
    guidanceDescription:
      "Ative ou desative a tarefa agendada e defina os horários e o tamanho dos lotes.",
    runButton: "Executar agora",
    running: "Executando…",
    done: "Concluído",
    sections: {
      general: "Geral",
      generalDescription:
        "Ative o processamento de devoluções e, se precisar, o modo de simulação.",
      schedule: "Agendamento",
      scheduleDescription:
        "Use uma expressão cron para definir quando processar as devoluções.",
      processing: "Processamento",
      processingDescription:
        "Defina quantos avisos de devolução processar por execução.",
      advanced: "Avançado",
      advancedDescription:
        "Defina a prioridade, o limite de tempo e as tentativas em caso de falha.",
    },
  },
};
