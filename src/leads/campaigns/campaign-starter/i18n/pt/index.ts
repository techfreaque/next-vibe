import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Gestão de campanhas",
  tag: "Início de campanhas",
  task: {
    description:
      "Inicie campanhas para novos leads mudando o status deles para PENDING",
  },
  errors: {
    server: {
      title: "Erro no servidor",
      description:
        "Ocorreu um erro ao processar a solicitação de início de campanhas",
    },
    invalidTransition: "Mudança de status inválida para iniciar a campanha",
    unauthorized: {
      title: "Acesso não autorizado",
      description: "Autenticação obrigatória",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Acesso proibido",
    },
    validation: {
      title: "Erro de validação",
      description: "Parâmetros da solicitação inválidos",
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
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas",
    },
    conflict: {
      title: "Conflito",
      description: "Ocorreu um conflito de dados",
    },
  },
  post: {
    title: "Início de campanhas",
    titleShort: "Iniciar campanha",
    description: "Inicie campanhas para novos leads",
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Autenticação obrigatória",
      },
      forbidden: { title: "Acesso negado", description: "Acesso proibido" },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao iniciar as campanhas",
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
        description: "Ocorreu um conflito de dados",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
    },
    fields: {
      timezone: {
        label: "Fuso horário",
        description: "Fuso horário do navegador para converter os horários",
      },
      dryRun: {
        label: "Simulação",
        description: "Execute sem aplicar alterações",
      },
      force: {
        label: "Forçar execução",
        description: "Execute fora dos dias ou horários agendados",
      },
    },
    response: {
      leadsProcessed: "Leads processados",
      leadsStarted: "Leads incluídos nas campanhas",
      leadsSkipped: "Leads ignorados",
      executionTimeMs: "Tempo de execução (ms)",
      errors: "Erros",
      quotaDetails: "Detalhes das cotas",
    },
    success: {
      title: "Inicialização de campanhas concluída",
      description: "A execução de início de campanhas foi concluída",
    },
  },
  get: {
    title: "Consultar configuração de início de campanhas",
    titleShort: "Configuração da campanha",
    description: "Consulte a configuração de início de campanhas",
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Autenticação obrigatória",
      },
      forbidden: { title: "Acesso negado", description: "Acesso proibido" },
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
        description: "Ocorreu um conflito de dados",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
    },
    fields: {
      timezone: {
        label: "Fuso horário",
        description: "Fuso horário do navegador para converter os horários",
      },
    },
    response: {
      dryRun: "Modo de simulação",
      minAgeHours: "Tempo mínimo de cadastro (horas)",
      enabledDays: "Dias ativos",
      enabledHours: "Horários ativos",
      localeConfig: "Configuração por localidade",
      leadsPerWeek: "Leads por semana",
      schedule: "Agendamento",
      enabled: "Ativado",
      priority: "Prioridade",
      timeout: "Tempo limite",
      retries: "Novas tentativas",
      retryDelay: "Intervalo entre tentativas",
    },
    success: {
      title: "Configuração carregada",
      description: "A configuração de início de campanhas foi carregada",
    },
  },
  put: {
    title: "Configurar início de campanhas",
    description: "Atualize a configuração de início de campanhas",
    dryRun: {
      label: "Modo de simulação",
      description: "Ative o modo de simulação para testar",
    },
    minAgeHours: {
      label: "Tempo mínimo de cadastro (horas)",
      description: "Horas mínimas desde o cadastro para processar o lead",
    },
    enabledDays: {
      label: "Dias ativos",
      description: "Dias da semana em que as campanhas podem rodar",
      monday: "Segunda-feira",
      tuesday: "Terça-feira",
      wednesday: "Quarta-feira",
      thursday: "Quinta-feira",
      friday: "Sexta-feira",
      saturday: "Sábado",
      sunday: "Domingo",
    },
    enabledHours: {
      label: "Horários ativos",
      description: "Horários do dia em que as campanhas podem rodar",
      start: {
        label: "Hora de início",
        description: "Hora do dia em que as campanhas começam (0-23)",
      },
      end: {
        label: "Hora de término",
        description: "Hora do dia em que as campanhas terminam (0-23)",
      },
    },
    localeConfig: {
      label: "Configuração por localidade",
      description:
        "Defina a cota semanal de leads e os dias e horários ativos para cada localidade",
    },
    leadsPerWeek: {
      label: "Leads por semana",
      description: "Número máximo de leads a processar por semana",
    },
    schedule: {
      label: "Agendamento",
      description: "Agendamento da execução de campanhas",
    },
    enabled: {
      label: "Ativado",
      description: "Ative ou desative o início de campanhas",
    },
    priority: {
      label: "Prioridade",
      description: "Prioridade de execução da campanha",
    },
    timeout: {
      label: "Tempo limite",
      description: "Tempo limite em milissegundos",
    },
    retries: {
      label: "Novas tentativas",
      description: "Número de novas tentativas",
    },
    retryDelay: {
      label: "Intervalo entre tentativas",
      description: "Intervalo entre tentativas em milissegundos",
    },
    success: {
      title: "Configuração salva",
      description: "A configuração de início de campanhas foi salva",
    },
  },
  priority: {
    critical: "Crítica",
    high: "Alta",
    medium: "Média",
    low: "Baixa",
    background: "Em segundo plano",
    filter: {
      all: "Todas as prioridades",
      highAndAbove: "Alta ou superior",
      mediumAndAbove: "Média ou superior",
    },
  },
  widget: {
    on: "Ativado",
    off: "Desativado",
    title: "Início de campanhas",
    titleSaved: "Configuração salva",
    description:
      "Inicie campanhas para novos leads prontos para receber contato.",
    saving: "Salvando...",
    save: "Salvar configurações",
    addLocale: "+ Adicionar localidade",
    guidanceTitle: "Configurar início de campanhas",
    guidanceDescription:
      "Defina o agendamento, os dias e horários ativos, as metas semanais de leads e as opções da tarefa cron.",
    runButton: "Iniciar campanhas",
    running: "Executando...",
    done: "Concluído",
    perRunBudget:
      "~{{perRunBudget}} leads por execução · {{totalRunsPerWeek}} execuções por semana",
    perRunBudgetFractional:
      "{{exactBudget}} por execução · {{totalRunsPerWeek}} execuções por semana (frações se acumulam entre execuções)",
    perRunBudgetZeroHint:
      "Aumente a cota semanal de leads ou reduza a frequência de execução",
    sections: {
      general: "Geral",
      generalDescription: "Ative o início de campanhas e o modo de simulação.",
      schedule: "Agendamento",
      scheduleDescription:
        "Quando as campanhas devem rodar? Defina a expressão cron, os dias e os horários ativos.",
      hoursTimezoneNote:
        "Os horários aparecem no fuso do seu navegador ({{offset}}). O servidor os guarda em UTC.",
      quotas: "Cotas",
      quotasDescription:
        "Defina quantos leads processar por semana em cada localidade.",
      advanced: "Avançado",
      advancedDescription:
        "Ajuste a prioridade, os tempos limite e as novas tentativas da tarefa.",
    },
    days: {
      mon: "Seg",
      tue: "Ter",
      wed: "Qua",
      thu: "Qui",
      fri: "Sex",
      sat: "Sáb",
      sun: "Dom",
    },
  },
};
