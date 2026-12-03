import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Importação de dados",
  tags: {
    leads: "Leads",
    management: "Gestão",
  },

  get: {
    title: "Consultar importação",
    titleShort: "Importação",
    description: "Consulte os detalhes de uma importação específica",
    actions: {
      retry: "Tentar de novo",
      stop: "Interromper",
      viewLeads: "Ver leads",
    },
    jobId: {
      label: "ID da importação",
      description: "Identificador único da importação",
    },
    form: {
      title: "Status da importação",
      description: "Status atual e andamento da importação",
    },
    response: {
      title: "Dados da importação",
      description: "Detalhes atuais da importação",
      info: {
        title: "Dados da importação",
        description: "Dados básicos da tarefa",
      },
      id: {
        content: "ID da importação",
      },
      fileName: {
        content: "Nome do arquivo",
      },
      status: {
        content: "Status da tarefa",
      },
      progress: {
        title: "Andamento da importação",
        description: "Progresso e números da importação",
      },
      totalRows: {
        content: "Total de linhas",
      },
      processedRows: {
        content: "Linhas processadas",
      },
      successfulImports: {
        content: "Importações concluídas",
      },
      failedImports: {
        content: "Importações com falha",
      },
      duplicateEmails: {
        content: "E-mails duplicados",
      },
      configuration: {
        title: "Configuração da tarefa",
        description: "Configuração atual da importação",
      },
      currentBatchStart: {
        content: "Primeira linha do lote atual",
      },
      batchSize: {
        content: "Tamanho do lote",
      },
      retryCount: {
        content: "Número de novas tentativas",
      },
      maxRetries: {
        content: "Limite de tentativas",
      },
      error: {
        content: "Mensagem de erro",
      },
      timestamps: {
        title: "Datas e horários da tarefa",
        description: "Datas e horários de cada etapa da tarefa",
      },
      createdAt: {
        content: "Criada em",
      },
      updatedAt: {
        content: "Atualizada em",
      },
      startedAt: {
        content: "Iniciada em",
      },
      completedAt: {
        content: "Concluída em",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "O ID da tarefa é inválido",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na conta para ver as importações",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para ver esta importação",
      },
      notFound: {
        title: "Tarefa não encontrada",
        description: "Nenhuma importação encontrada com esse ID",
      },
      server: {
        title: "Erro no servidor",
        description: "Erro ao consultar a importação",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações pendentes",
      },
      conflict: {
        title: "Conflito",
        description: "Um conflito impediu a consulta à importação",
      },
    },
    success: {
      title: "Sucesso",
      description: "Dados da importação carregados",
    },
  },
  patch: {
    title: "Atualizar importação",
    titleShort: "Editar importação",
    description: "Altere as configurações da importação",
    jobId: {
      label: "ID da importação",
      description: "Identificador único da importação",
    },
    form: {
      title: "Atualizar configurações da importação",
      description: "Altere a configuração desta importação",
    },
    settings: {
      title: "Configurações da importação",
      description: "Opções de processamento da importação",
    },
    batchSize: {
      label: "Tamanho do lote",
      description: "Número de linhas a processar por lote",
      placeholder: "100",
    },
    maxRetries: {
      label: "Limite de tentativas",
      description:
        "Número máximo de novas tentativas para linhas que deram erro",
      placeholder: "3",
    },
    response: {
      title: "Dados atualizados da importação",
      description: "Detalhes da importação após a atualização",
      info: {
        title: "Dados da importação",
        description: "Dados básicos da tarefa",
      },
      id: {
        content: "ID da importação",
      },
      fileName: {
        content: "Nome do arquivo",
      },
      status: {
        content: "Status da tarefa",
      },
      progress: {
        title: "Andamento da importação",
        description: "Progresso e números da importação",
      },
      totalRows: {
        content: "Total de linhas",
      },
      processedRows: {
        content: "Linhas processadas",
      },
      successfulImports: {
        content: "Importações concluídas",
      },
      failedImports: {
        content: "Importações com falha",
      },
      duplicateEmails: {
        content: "E-mails duplicados",
      },
      configuration: {
        title: "Configuração da tarefa",
        description: "Configuração atual da importação",
      },
      currentBatchStart: {
        content: "Primeira linha do lote atual",
      },
      batchSize: {
        content: "Tamanho do lote",
      },
      retryCount: {
        content: "Número de novas tentativas",
      },
      maxRetries: {
        content: "Limite de tentativas",
      },
      error: {
        content: "Mensagem de erro",
      },
      timestamps: {
        title: "Datas e horários da tarefa",
        description: "Datas e horários de cada etapa da tarefa",
      },
      createdAt: {
        content: "Criada em",
      },
      updatedAt: {
        content: "Atualizada em",
      },
      startedAt: {
        content: "Iniciada em",
      },
      completedAt: {
        content: "Concluída em",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Os dados informados são inválidos",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na conta para atualizar importações",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para atualizar esta importação",
      },
      notFound: {
        title: "Tarefa não encontrada",
        description: "Nenhuma importação encontrada com esse ID",
      },
      server: {
        title: "Erro no servidor",
        description: "Erro ao atualizar a importação",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações pendentes",
      },
      conflict: {
        title: "Conflito na atualização",
        description: "Outra pessoa alterou a importação",
      },
    },
    success: {
      title: "Sucesso",
      description: "Importação atualizada",
    },
  },
  delete: {
    title: "Excluir importação",
    titleShort: "Excluir importação",
    description: "Exclua uma importação específica",
    jobId: {
      label: "ID da importação",
      description: "Identificador único da importação que você quer excluir",
    },
    form: {
      title: "Excluir importação",
      description: "Confirme a exclusão da importação",
    },
    response: {
      title: "Resultado da exclusão",
      description: "Resultado da solicitação de exclusão",
      success: {
        content: "Status da operação",
      },
      message: {
        content: "Mensagem sobre a exclusão",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "O ID da tarefa é inválido",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na conta para excluir importações",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para excluir esta importação",
      },
      notFound: {
        title: "Tarefa não encontrada",
        description: "Nenhuma importação encontrada com esse ID",
      },
      server: {
        title: "Erro no servidor",
        description: "Erro ao excluir a importação",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações pendentes",
      },
      conflict: {
        title: "Conflito na exclusão",
        description: "Não é possível excluir uma importação em andamento",
      },
    },
    success: {
      title: "Sucesso",
      description: "Importação excluída",
    },
  },
  retry: {
    category: "Importação de dados",
    tags: {
      leads: "Leads",
      management: "Gestão",
    },

    post: {
      title: "Tentar importar de novo",
      description: "Tente de novo uma importação que falhou",
      jobId: {
        label: "ID da importação",
        description:
          "Identificador único da importação que você quer tentar de novo",
      },
      form: {
        title: "Tentar importar de novo",
        description: "Repita a importação que falhou",
      },
      response: {
        title: "Resultado da nova tentativa",
        description: "Resultado da solicitação de nova tentativa",
        success: {
          content: "Status da operação",
        },
        message: {
          content: "Mensagem sobre a nova tentativa",
        },
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "O ID da tarefa é inválido",
        },
        unauthorized: {
          title: "Acesso não autorizado",
          description: "Entre na conta para repetir importações",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para repetir esta importação",
        },
        notFound: {
          title: "Tarefa não encontrada",
          description: "Nenhuma importação encontrada com esse ID",
        },
        server: {
          title: "Erro no servidor",
          description: "Erro ao repetir a importação",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        network: {
          title: "Erro de rede",
          description: "Não foi possível conectar ao servidor",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações pendentes",
        },
        conflict: {
          title: "Conflito na nova tentativa",
          description: "Não é possível repetir uma importação em andamento",
        },
      },
      success: {
        title: "Sucesso",
        description: "Nova tentativa de importação executada",
      },
    },
    widget: {
      title: "Tentar importar de novo",
      successMessage: "Nova tentativa de importação iniciada",
    },
  },
  stop: {
    category: "Importação de dados",
    tags: {
      leads: "Leads",
      management: "Gestão",
    },

    post: {
      title: "Interromper importação",
      description: "Interrompa uma importação em andamento",
      jobId: {
        label: "ID da importação",
        description:
          "Identificador único da importação que você quer interromper",
      },
      form: {
        title: "Interromper importação",
        description: "Interrompa a importação em execução",
      },
      response: {
        title: "Resultado da interrupção",
        description: "Resultado da solicitação de interrupção",
        success: {
          content: "Status da operação",
        },
        message: {
          content: "Mensagem sobre a interrupção",
        },
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "O ID da tarefa é inválido",
        },
        unauthorized: {
          title: "Acesso não autorizado",
          description: "Entre na conta para interromper importações",
        },
        forbidden: {
          title: "Acesso negado",
          description:
            "Você não tem permissão para interromper esta importação",
        },
        notFound: {
          title: "Tarefa não encontrada",
          description: "Nenhuma importação encontrada com esse ID",
        },
        server: {
          title: "Erro no servidor",
          description: "Erro ao interromper a importação",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        network: {
          title: "Erro de rede",
          description: "Não foi possível conectar ao servidor",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações pendentes",
        },
        conflict: {
          title: "Conflito na interrupção",
          description: "Só é possível interromper uma importação em andamento",
        },
      },
      success: {
        title: "Sucesso",
        description: "Importação interrompida",
      },
    },
    widget: {
      title: "Interromper importação",
      successMessage: "Importação interrompida",
    },
  },
  widget: {
    status: {
      title: "Status da importação",
      jobId: "ID da importação",
      loadingJobStatus: "Carregando status da importação…",
      totalRows: "Total de linhas",
      processed: "Processadas",
      imported: "Importadas",
      failed: "Com falha",
      duplicates: "Duplicadas",
      progress: "Progresso",
      configurationTitle: "Configuração",
      batchSize: "Tamanho do lote",
      batchStart: "Primeira linha do lote",
      retries: "Tentativas",
      timestampsTitle: "Datas e horários",
      created: "Criada",
      started: "Iniciada",
      completed: "Concluída",
      jobStatus: {
        enums: {
          csvImportJobStatus: {
            pending: "Pendente",
            processing: "Em andamento",
            completed: "Concluída",
            failed: "Com falha",
          },
        },
      },
    },
    retry: {
      title: "Tentar importar de novo",
      loadingRetrying: "Tentando importar de novo…",
      successMessage: "Nova tentativa de importação executada",
      failureMessage: "A nova tentativa falhou",
      viewJobStatus: "Ver status da importação",
      viewLeads: "Ver leads",
    },
    stop: {
      title: "Interromper importação",
      loadingStopping: "Interrompendo a importação…",
      successMessage: "Importação interrompida",
      failureMessage: "Falha ao interromper a importação",
      viewLeads: "Ver leads",
      startNewImport: "Iniciar nova importação",
    },
  },
};
