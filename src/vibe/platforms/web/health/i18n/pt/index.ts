import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Gerenciamento do servidor",

  tag: "Saúde",
  get: {
    title: "Verificação de saúde",
    titleShort: "Saúde",
    description: "Consulte o status de saúde e o diagnóstico do servidor",
    form: {
      title: "Opções da verificação de saúde",
      description: "Configure os parâmetros da verificação de saúde",
    },
    fields: {
      detailed: {
        title: "Relatório detalhado",
        description: "Incluir informações detalhadas do sistema",
      },
      includeDatabase: {
        title: "Incluir banco de dados",
        description: "Incluir verificações de saúde do banco de dados",
      },
      includeTasks: {
        title: "Incluir tarefas",
        description: "Incluir verificações do executor de tarefas",
      },
      includeSystem: {
        title: "Incluir sistema",
        description: "Incluir informações de recursos do sistema",
      },
    },
    widget: {
      refresh: "Executar verificação",
      health: {
        healthy: "Saudável",
        warning: "Alerta",
        critical: "Crítico",
        unknown: "Desconhecido",
      },
      results: {
        pass: "Aprovado",
        warn: "Alerta",
        fail: "Falhou",
      },
      checks: {
        traffic: "Prontidão de tráfego",
        process: "Processo do servidor",
      },
      messages: {
        draining: "Drenando tráfego. {{count}} streams ainda ativos.",
        accepting: "Aceitando tráfego. {{count}} streams ativos.",
        memory: "Uso alto de memória ({{usage}}).",
        processOk: "O servidor está funcionando normalmente.",
        databaseOk: "Conexão com o banco de dados concluída.",
        databaseFailed: "Falha na conexão com o banco de dados.",
        tasksDisabled: "O executor de tarefas está desativado neste ambiente.",
        tasksOk: "O executor de tarefas está disponível.",
        systemOk: "Os recursos do sistema estão saudáveis.",
      },
    },
    response: {
      status: {
        title: "Status",
        description: "Status geral de saúde",
      },
      timestamp: {
        title: "Verificado em",
        description: "Horário da verificação de saúde",
      },
      uptime: {
        title: "Tempo de atividade",
        description: "Tempo desde o início do processo do servidor",
      },
      revision: {
        title: "Commit do build",
      },
      environment: {
        title: "Ambiente",
        description: "Informações de ambiente do servidor",
        name: {
          title: "Nome do ambiente",
        },
        nodeEnv: {
          title: "Ambiente Node",
        },
        platform: {
          title: "Plataforma",
        },
        supportsTaskRunners: {
          title: "Suporta executores de tarefas",
        },
      },
      database: {
        title: "Status do banco de dados",
        description: "Status da conexão com o banco de dados",
        status: {
          title: "Status da conexão",
        },
        responseTime: {
          title: "Tempo de resposta (ms)",
        },
        error: {
          title: "Mensagem de erro",
        },
      },
      tasks: {
        title: "Status das tarefas",
        description: "Status do executor de tarefas",
        runnerStatus: {
          title: "Status do executor",
        },
        activeTasks: {
          title: "Tarefas ativas",
        },
        totalTasks: {
          title: "Total de tarefas",
        },
        errors: {
          title: "Quantidade de erros",
        },
        lastError: {
          title: "Último erro",
        },
      },
      system: {
        title: "Informações do sistema",
        description: "Informações de recursos do sistema",
        memory: {
          title: "Uso de memória",
          description: "Informações de memória do sistema",
          used: {
            title: "Memória usada",
          },
          total: {
            title: "Memória total",
          },
          percentage: {
            title: "Uso de memória %",
          },
        },
        cpu: {
          title: "Uso de CPU",
          description: "Informações de CPU do sistema",
          usage: {
            title: "Uso de CPU %",
          },
          loadAverage: {
            title: "Carga média",
          },
        },
        disk: {
          title: "Uso de disco",
          description: "Informações de disco do sistema",
          available: {
            title: "Espaço disponível",
          },
          total: {
            title: "Espaço total",
          },
          percentage: {
            title: "Uso de disco %",
          },
        },
      },
      checks: {
        title: "Verificações de saúde",
        description: "Verificações individuais de cada componente",
        item: {
          title: "Verificação de saúde",
          description: "Resultado individual da verificação de saúde",
          name: {
            title: "Nome da verificação",
          },
          status: {
            title: "Status da verificação",
          },
          message: {
            title: "Mensagem da verificação",
          },
          duration: {
            title: "Duração (ms)",
          },
        },
      },
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de solicitação inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
        checkFailed: "Falha na verificação de saúde: {{error}}",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso proibido",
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
        description: "Há alterações não salvas",
      },
    },
    success: {
      title: "Sucesso",
      description: "Verificação de saúde concluída com sucesso",
    },
  },
};
