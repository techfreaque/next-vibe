import { regionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    import: "Importação",
    leads: "Leads",
    csv: "CSV",
  },

  category: "Importação de dados",
  post: {
    title: "Importar leads",
    titleShort: "Importar leads",
    description: "Importe leads de um arquivo CSV",
    form: {
      title: "Configuração da importação",
      description: "Defina como importar os leads",
    },
    file: {
      label: "Arquivo CSV",
      description: "Conteúdo do arquivo CSV codificado em base64",
      placeholder: "Cole o conteúdo do CSV em base64",
      helpText: "Envie um arquivo CSV com os dados dos leads",
    },
    fileName: {
      label: "Nome do arquivo",
      description: "Nome do arquivo CSV",
      placeholder: "leads.csv",
      helpText: "Use um nome que identifique o arquivo",
    },
    skipDuplicates: {
      label: "Ignorar duplicatas",
      description: "Ignore leads com endereços de e-mail repetidos",
      helpText: "Ative para pular automaticamente os endereços já cadastrados",
    },
    updateExisting: {
      label: "Atualizar leads existentes",
      description: "Atualize os leads já cadastrados com os novos dados",
      helpText: "Ative para atualizar os leads existentes em vez de pulá-los",
    },
    defaultCountry: {
      label: "País padrão",
      description: "País usado quando o lead não tem país informado",
      helpText: "Selecione o código de país padrão",
    },
    defaultLanguage: {
      label: "Idioma padrão",
      description: "Idioma usado quando o lead não tem idioma informado",
      helpText: "Selecione o código de idioma padrão",
    },
    defaultStatus: {
      label: "Status padrão",
      description: "Status inicial dos leads importados",
      helpText: "Selecione o status inicial dos novos leads",
    },
    defaultCampaignStage: {
      label: "Etapa padrão da campanha",
      description:
        "Etapa padrão da campanha de e-mail para os leads importados",
      helpText: "Selecione a etapa inicial da campanha",
    },
    defaultSource: {
      label: "Origem padrão",
      description: "Origem atribuída aos leads importados por padrão",
      helpText: "Selecione a origem para identificar de onde vieram os leads",
    },
    useChunkedProcessing: {
      label: "Processar em lotes",
      description:
        "Divida importações grandes em lotes processados em segundo plano",
      helpText: "Ative para arquivos com mais de 1.000 linhas",
    },
    batchSize: {
      label: "Tamanho do lote",
      description: "Número de linhas por lote",
      helpText: "Recomendamos 2.000 linhas por lote",
    },
    response: {
      batchId: "ID do lote",
      totalRows: "Total de linhas",
      successfulImports: "Importações concluídas",
      failedImports: "Importações com falha",
      duplicateEmails: "E-mails duplicados",
      errors: "Erros de importação",
      summary: "Resumo da importação",
      isChunkedProcessing: "Processamento em lotes",
      jobId: "ID da tarefa em segundo plano",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description:
          "Os parâmetros da importação ou o formato do CSV são inválidos",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Entre na sua conta para importar leads",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para importar leads",
      },
      notFound: {
        title: "Não encontrado",
        description: "O arquivo CSV não existe ou é inválido",
      },
      conflict: {
        title: "Conflito",
        description: "Houve um conflito de dados durante a importação",
      },
      server: {
        title: "Erro no servidor",
        description: "O servidor encontrou um erro durante a importação",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido durante a importação",
      },
      network: {
        title: "Erro de rede",
        description: "A conexão falhou durante a importação",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "O formulário de importação tem alterações não salvas",
      },
    },
    success: {
      title: "Importação iniciada",
      description: "A importação de leads começou",
    },
    widget: {
      headerTitle: "Importar leads de um CSV",
      exportTemplateButton: "Exportar modelo",
      importGuideTitle: "Guia de importação",
      importGuideSubtitle: "Envie um arquivo CSV com estas colunas:",
      importGuideNote:
        "Só {{email}} é obrigatório. Quando as outras colunas faltarem, a importação usa os valores padrão definidos abaixo.",
      fileRequirementsTitle: "Requisitos do arquivo",
      fileRequirementFormat:
        "Use o formato CSV, com valores separados por vírgula e codificação UTF-8",
      fileRequirementHeader: "Use a primeira linha para os nomes das colunas",
      fileRequirementSize: "O tamanho máximo recomendado é de 50 MB por envio",
      fileRequirementChunked:
        "Para arquivos com mais de cerca de 5.000 linhas, ative {{chunkedProcessing}} para evitar que o tempo de espera expire",
      chunkedProcessingLabel: "Processamento em lotes",
      downloadTemplateLink: "Baixar modelo de CSV",
      loadingText: "Importando leads…",
      backgroundProcessingTitle: "Processamento em segundo plano",
      backgroundProcessingNote:
        "A importação entrou na fila com o ID {{jobId}}. O sistema vai processar {{totalRows}} linhas em segundo plano.",
      checkJobStatusButton: "Acompanhar tarefa",
      stopJobButton: "Interromper tarefa",
      retryFailedButton: "Reprocessar falhas",
      statTotalRows: "Total de linhas",
      statImported: "Importados",
      statDuplicates: "Duplicatas",
      statFailed: "Com falha",
      viewImportedLeadsButton: "Ver leads importados",
      retryFailedWithCountButton: "Reprocessar falhas ({{count}})",
      summaryTitle: "Resumo",
      summaryNewLeads: "Novos leads",
      summaryUpdated: "Atualizados",
      summarySkipped: "Ignorados",
      successRateLabel: "Taxa de sucesso",
      importErrorsTitle: "{{count}} erros de importação",
      errorRowLabel: "Linha {{row}}",
      findLeadButton: "Buscar lead",
    },
  },
  process: {
    tag: "Processamento de importações",
    post: {
      title: "Processar tarefas de importação",
      titleShort: "Processar importações",
      description: "Processe as importações de CSV pendentes",
      container: {
        title: "Configuração do processamento de importações",
        description: "Defina como processar as importações",
      },
      fields: {
        maxJobsPerRun: {
          label: "Máximo de tarefas por execução",
          description:
            "Limite de tarefas que o sistema processa em cada execução",
        },
        maxRetriesPerJob: {
          label: "Máximo de novas tentativas por tarefa",
          description: "Limite de novas tentativas para cada tarefa",
        },
        dryRun: {
          label: "Simulação",
          description: "Execute sem aplicar alterações",
        },
        selfTaskId: {
          label: "ID desta tarefa",
          description:
            "ID interno que permite à tarefa se remover após o processamento",
        },
      },
      response: {
        jobsProcessed: "Tarefas processadas",
        totalRowsProcessed: "Total de linhas processadas",
        successfulImports: "Importações concluídas",
        failedImports: "Importações com falha",
      },
      errors: {
        unauthorized: {
          title: "Autenticação necessária",
          description: "Você precisa se autenticar",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para acessar este recurso",
        },
        server: {
          title: "Erro no servidor",
          description: "Falha ao processar as importações",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro desconhecido",
        },
        validation: {
          title: "Erro de validação",
          description: "Os parâmetros da solicitação são inválidos",
        },
      },
      success: {
        title: "Processamento das importações concluído",
        description: "O sistema processou as tarefas de importação",
      },
    },
  },
  widget: {
    header: {
      title: "Tarefas de importação",
      newImport: "Nova importação",
    },
    filter: {
      all: "Todas",
      completed: "Concluída",
      failed: "Com falha",
      pending: "Pendente",
      running: "Em andamento",
    },
    loading: "Carregando tarefas de importação…",
    empty: {
      title: "Nenhuma tarefa de importação encontrada",
      withFilter: "Tente outro filtro ou inicie uma nova importação.",
      withoutFilter: "Inicie sua primeira importação para acompanhá-la aqui.",
      newImport: "Nova importação",
    },
  },
  jobs: {
    jobId: {
      category: "Importação de dados",
      tags: {
        leads: "Leads",
        management: "Gerenciamento",
      },

      get: {
        title: "Consultar tarefa de importação",
        description: "Consulte os detalhes de uma tarefa de importação",
        actions: {
          retry: "Tentar de novo",
          stop: "Interromper",
          viewLeads: "Ver leads",
        },
        jobId: {
          label: "ID da tarefa",
          description: "Identificador único da tarefa de importação",
        },
        form: {
          title: "Status da tarefa de importação",
          description: "Confira o status e o progresso da tarefa de importação",
        },
        response: {
          title: "Dados da tarefa",
          description: "Detalhes da tarefa de importação",
          info: {
            title: "Dados da tarefa",
            description: "Dados básicos da tarefa",
          },
          id: {
            content: "ID da tarefa",
          },
          fileName: {
            content: "Nome do arquivo",
          },
          status: {
            content: "Status da tarefa",
          },
          progress: {
            title: "Progresso da importação",
            description: "Acompanhe o progresso e os números da importação",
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
            description: "Configuração atual da tarefa",
          },
          currentBatchStart: {
            content: "Início do lote atual",
          },
          batchSize: {
            content: "Tamanho do lote",
          },
          retryCount: {
            content: "Número de novas tentativas",
          },
          maxRetries: {
            content: "Máximo de novas tentativas",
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
            title: "Autenticação necessária",
            description: "Você precisa se autenticar para ver as tarefas",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Você não tem permissão para ver esta tarefa",
          },
          notFound: {
            title: "Tarefa não encontrada",
            description: "Nenhuma tarefa de importação tem esse ID",
          },
          server: {
            title: "Erro no servidor",
            description: "Falha ao consultar a tarefa",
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
            description: "Você tem alterações não salvas",
          },
          conflict: {
            title: "Conflito",
            description: "Houve um conflito ao consultar a tarefa",
          },
        },
        success: {
          title: "Sucesso",
          description: "Dados da tarefa consultados",
        },
      },
      patch: {
        title: "Atualizar tarefa de importação",
        description: "Altere a configuração da tarefa de importação",
        jobId: {
          label: "ID da tarefa",
          description: "Identificador único da tarefa de importação",
        },
        form: {
          title: "Atualizar configuração da tarefa",
          description: "Altere como a tarefa de importação é executada",
        },
        settings: {
          title: "Configuração da tarefa",
          description: "Opções de configuração da tarefa de importação",
        },
        batchSize: {
          label: "Tamanho do lote",
          description: "Número de linhas processadas em cada lote",
          placeholder: "100",
        },
        maxRetries: {
          label: "Máximo de novas tentativas",
          description: "Máximo de novas tentativas para as linhas com falha",
          placeholder: "3",
        },
        response: {
          title: "Dados atualizados da tarefa",
          description: "Detalhes da tarefa de importação após a atualização",
          info: {
            title: "Dados da tarefa",
            description: "Dados básicos da tarefa",
          },
          id: {
            content: "ID da tarefa",
          },
          fileName: {
            content: "Nome do arquivo",
          },
          status: {
            content: "Status da tarefa",
          },
          progress: {
            title: "Progresso da importação",
            description: "Acompanhe o progresso e os números da importação",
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
            description: "Configuração atual da tarefa",
          },
          currentBatchStart: {
            content: "Início do lote atual",
          },
          batchSize: {
            content: "Tamanho do lote",
          },
          retryCount: {
            content: "Número de novas tentativas",
          },
          maxRetries: {
            content: "Máximo de novas tentativas",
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
            title: "Autenticação necessária",
            description: "Você precisa se autenticar para atualizar tarefas",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Você não tem permissão para atualizar esta tarefa",
          },
          notFound: {
            title: "Tarefa não encontrada",
            description: "Nenhuma tarefa de importação tem esse ID",
          },
          server: {
            title: "Erro no servidor",
            description: "Falha ao atualizar a tarefa",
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
            description: "Você tem alterações não salvas",
          },
          conflict: {
            title: "Conflito na atualização",
            description: "Outro usuário alterou a tarefa",
          },
        },
        success: {
          title: "Sucesso",
          description: "Tarefa de importação atualizada",
        },
      },
      delete: {
        title: "Excluir tarefa de importação",
        description: "Exclua uma tarefa de importação específica",
        jobId: {
          label: "ID da tarefa",
          description: "Identificador único da tarefa de importação a excluir",
        },
        form: {
          title: "Excluir tarefa de importação",
          description: "Confirme a exclusão da tarefa de importação",
        },
        response: {
          title: "Resultado da exclusão",
          description: "Saiba se o sistema excluiu a tarefa",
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
            title: "Autenticação necessária",
            description: "Você precisa se autenticar para excluir tarefas",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Você não tem permissão para excluir esta tarefa",
          },
          notFound: {
            title: "Tarefa não encontrada",
            description: "Nenhuma tarefa de importação tem esse ID",
          },
          server: {
            title: "Erro no servidor",
            description: "Falha ao excluir a tarefa",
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
            description: "Você tem alterações não salvas",
          },
          conflict: {
            title: "Conflito na exclusão",
            description:
              "Aguarde o processamento terminar para excluir a tarefa",
          },
        },
        success: {
          title: "Sucesso",
          description: "Tarefa de importação excluída",
        },
      },
      retry: {
        category: "Importação de dados",
        tags: {
          leads: "Leads",
          management: "Gerenciamento",
        },

        post: {
          title: "Executar tarefa de importação de novo",
          description: "Execute de novo uma tarefa de importação com falha",
          jobId: {
            label: "ID da tarefa",
            description:
              "Identificador único da tarefa de importação a executar de novo",
          },
          form: {
            title: "Executar tarefa de importação de novo",
            description:
              "Tente executar de novo a tarefa de importação que falhou",
          },
          response: {
            title: "Resultado da nova tentativa",
            description:
              "Saiba se o sistema conseguiu executar a tarefa de novo",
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
              title: "Autenticação necessária",
              description:
                "Você precisa se autenticar para executar tarefas de novo",
            },
            forbidden: {
              title: "Acesso negado",
              description:
                "Você não tem permissão para executar esta tarefa de novo",
            },
            notFound: {
              title: "Tarefa não encontrada",
              description: "Nenhuma tarefa de importação tem esse ID",
            },
            server: {
              title: "Erro no servidor",
              description: "Falha ao executar a tarefa de novo",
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
              description: "Você tem alterações não salvas",
            },
            conflict: {
              title: "Conflito na nova tentativa",
              description:
                "A tarefa ainda está em processamento. Aguarde para tentar de novo",
            },
          },
          success: {
            title: "Sucesso",
            description: "Tarefa de importação executada de novo",
          },
        },
        widget: {
          title: "Executar tarefa de importação de novo",
          successMessage: "Nova tentativa iniciada",
        },
      },
      stop: {
        category: "Importação de dados",
        tags: {
          leads: "Leads",
          management: "Gerenciamento",
        },

        post: {
          title: "Interromper tarefa de importação",
          description: "Interrompa uma tarefa de importação em andamento",
          jobId: {
            label: "ID da tarefa",
            description:
              "Identificador único da tarefa de importação a interromper",
          },
          form: {
            title: "Interromper tarefa de importação",
            description: "Interrompa a tarefa de importação em andamento",
          },
          response: {
            title: "Resultado da interrupção",
            description: "Saiba se o sistema interrompeu a tarefa",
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
              title: "Autenticação necessária",
              description:
                "Você precisa se autenticar para interromper tarefas",
            },
            forbidden: {
              title: "Acesso negado",
              description:
                "Você não tem permissão para interromper esta tarefa",
            },
            notFound: {
              title: "Tarefa não encontrada",
              description: "Nenhuma tarefa de importação tem esse ID",
            },
            server: {
              title: "Erro no servidor",
              description: "Falha ao interromper a tarefa",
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
              description: "Você tem alterações não salvas",
            },
            conflict: {
              title: "Conflito na interrupção",
              description: "Só é possível interromper tarefas em processamento",
            },
          },
          success: {
            title: "Sucesso",
            description: "Tarefa de importação interrompida",
          },
        },
        widget: {
          title: "Interromper tarefa de importação",
          successMessage: "Tarefa interrompida",
        },
      },
      widget: {
        status: {
          title: "Status da tarefa de importação",
          loadingJobStatus: "Carregando status da tarefa…",
          totalRows: "Total de linhas",
          processed: "Processadas",
          imported: "Importados",
          failed: "Com falha",
          duplicates: "Duplicatas",
          progress: "Progresso",
          configurationTitle: "Configuração",
          batchSize: "Tamanho do lote",
          batchStart: "Início do lote",
          retries: "Novas tentativas",
          timestampsTitle: "Datas e horários",
          created: "Criação",
          started: "Início",
          completed: "Concluída",
          jobStatus: {
            enums: {
              csvImportJobStatus: {
                pending: "Pendente",
                processing: "Em processamento",
                completed: "Concluída",
                failed: "Com falha",
              },
            },
          },
        },
        retry: {
          title: "Executar tarefa de importação de novo",
          loadingRetrying: "Executando a tarefa de novo…",
          successMessage: "Tarefa executada de novo",
          failureMessage: "Reprocessar falhas",
          viewJobStatus: "Ver status da tarefa",
          viewLeads: "Ver leads",
        },
        stop: {
          title: "Interromper tarefa de importação",
          loadingStopping: "Interrompendo a tarefa…",
          successMessage: "Tarefa interrompida",
          failureMessage: "Falha ao interromper",
          viewLeads: "Ver leads",
          startNewImport: "Iniciar nova importação",
        },
      },
    },
  },
  status: {
    category: "Importação de dados",
    tags: {
      import: "Importação",
      jobs: "Tarefas",
      list: "Lista",
    },

    get: {
      title: "Status das tarefas de importação",
      titleShort: "Tarefas de importação",
      description: "Liste e acompanhe as tarefas de importação de CSV",
      actions: {
        refresh: "Atualizar",
        refreshing: "Atualizando…",
      },
      form: {
        title: "Filtros de tarefas",
        description: "Filtre por status e defina a paginação dos resultados",
      },
      filters: {
        title: "Filtros",
        description: "Opções de filtro das tarefas de importação",
      },
      status: {
        label: "Status da tarefa",
        description: "Filtre pelo status da tarefa",
        placeholder: "Selecione o status",
      },
      limit: {
        label: "Resultados por página",
        description: "Número de tarefas a retornar",
        placeholder: "50",
      },
      offset: {
        label: "Posição inicial na lista",
        description: "Número de tarefas a pular",
        placeholder: "0",
      },
      response: {
        title: "Tarefas de importação",
        description:
          "Lista de tarefas de importação com o status atual de cada uma",
        statusCounts: "Total por status",
        items: {
          title: "Lista de tarefas",
        },
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Os parâmetros do filtro são inválidos",
        },
        unauthorized: {
          title: "Autenticação necessária",
          description:
            "Você precisa se autenticar para ver as tarefas de importação",
        },
        forbidden: {
          title: "Acesso negado",
          description:
            "Você não tem permissão para ver as tarefas de importação",
        },
        notFound: {
          title: "Não encontrado",
          description: "Nenhuma tarefa de importação encontrada",
        },
        server: {
          title: "Erro no servidor",
          description: "Erro no servidor ao buscar as tarefas",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro desconhecido",
        },
        network: {
          title: "Erro de rede",
          description: "A conexão falhou durante a busca das tarefas",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Há alterações não salvas",
        },
        conflict: {
          title: "Conflito",
          description: "Houve um conflito de dados",
        },
      },
      success: {
        title: "Tarefas encontradas",
        description: "Lista de tarefas de importação carregada",
      },
    },
    widget: {
      status: {
        pending: "Pendente",
        running: "Em andamento",
        completed: "Concluída",
        failed: "Com falha",
        stopped: "Interrompida",
      },
      filter: {
        all: "Todas",
        pending: "Pendente",
        running: "Em andamento",
        completed: "Concluída",
        failed: "Com falha",
      },
      progress: {
        rows: "linhas",
      },
      job: {
        total: "Total:",
        processed: "Processadas:",
        ok: "OK:",
        fail: "Falhas:",
        created: "Criação:",
        done: "Conclusão:",
      },
      header: {
        title: "Tarefas de importação",
        newImport: "Nova importação",
      },
      loading: "Carregando tarefas de importação…",
      empty: {
        title: "Nenhuma tarefa de importação encontrada",
        withFilter: "Tente outro filtro ou inicie uma nova importação.",
        withoutFilter: "Inicie sua primeira importação para acompanhá-la aqui.",
        newImport: "Nova importação",
      },
    },
  },
  csv: {
    post: {
      title: "Importar dados de CSV",
      description:
        "Importe dados de arquivos CSV com processamento e validação",
      form: {
        title: "Configuração da importação de CSV",
        description: "Defina como importar seus dados do CSV",
      },
      fileSection: {
        title: "Envio de arquivo",
        description: "Selecione o arquivo CSV e indique o tipo de dados",
      },
      file: {
        label: "Arquivo CSV",
        description: "Selecione um arquivo CSV de até 10 MB",
        placeholder: "Escolher arquivo CSV…",
        helpText:
          "Use um CSV com valores separados por vírgula e os nomes das colunas na primeira linha.",
      },
      fileName: {
        label: "Nome do arquivo",
        description: "Nome de referência para esta importação",
        placeholder: "Ex.: importação de leads de janeiro de 2024",
      },
      domain: {
        label: "Tipo de dados",
        description: "Que tipo de dados você vai importar?",
        placeholder: "Selecione o tipo de dados…",
      },
      processingSection: {
        title: "Opções de processamento",
        description: "Defina como processar os dados",
      },
      skipDuplicates: {
        label: "Ignorar duplicatas",
        description: "Ignore registros com endereços de e-mail repetidos",
        helpText:
          "Recomendamos ativar para evitar importar o mesmo contato duas vezes",
      },
      updateExisting: {
        label: "Atualizar leads existentes",
        description:
          "Atualize os registros existentes com os novos dados do CSV",
        helpText:
          "Se você deixar a opção desmarcada, os registros existentes ficam como estão",
      },
      useChunkedProcessing: {
        label: "Processamento em segundo plano",
        description: "Processe arquivos grandes em segundo plano",
        helpText: "Recomendamos para arquivos com mais de 500 registros",
      },
      batchSize: {
        label: "Tamanho do lote",
        description: "Número de registros processados por vez",
        placeholder: "100",
        helpText:
          "Lotes menores dão mais estabilidade. Lotes maiores terminam mais rápido",
      },
      defaultsSection: {
        title: "Valores padrão (opcionais)",
        description: "Defina o que usar quando essas informações faltarem",
      },
      defaultCountry: {
        label: "País padrão",
        description: "País para registros sem localização",
        placeholder: "Selecione o país…",
      },
      defaultLanguage: {
        label: "Idioma padrão",
        description: "Idioma para registros sem preferência de idioma",
        placeholder: "Selecione o idioma…",
      },
      response: {
        title: "Resultados da importação",
        description: "Resumo da importação do CSV",
        basicResults: {
          title: "Resultados principais",
          description: "Números principais da importação",
        },
        batchId: {
          label: "ID do lote",
        },
        totalRows: {
          label: "Total de linhas",
        },
        isChunkedProcessing: {
          label: "Processamento em segundo plano",
        },
        jobId: {
          label: "ID da tarefa",
        },
        statistics: {
          title: "Estatísticas da importação",
          description: "Confira os números detalhados da importação",
        },
        successfulImports: {
          label: "Importações concluídas",
        },
        failedImports: {
          label: "Importações com falha",
        },
        duplicateEmails: {
          label: "E-mails duplicados",
        },
        processingTimeMs: {
          label: "Tempo de processamento (ms)",
        },
        summary: {
          title: "Resumo da importação",
          description: "Visão geral dos resultados",
        },
        newRecords: {
          label: "Novos registros",
        },
        updatedRecords: {
          label: "Registros atualizados",
        },
        skippedDuplicates: {
          label: "Duplicatas ignoradas",
        },
        errors: {
          title: "Detalhes dos erros",
          row: {
            label: "Linha",
          },
          email: {
            label: "E-mail",
          },
          error: {
            label: "Erro",
          },
        },
        nextSteps: {
          title: "Próximos passos",
          item: {
            label: "Próximo passo",
          },
        },
      },
      errors: {
        validation: {
          title: "Dados inválidos para importação",
          description: "Confira o arquivo CSV e as configurações",
          emptyFile: "O arquivo CSV precisa ter conteúdo",
          emptyFileName: "Dê um nome a esta importação",
          invalidDomain: "Selecione um tipo de dados válido",
          invalidBatchSize: "O tamanho do lote deve ficar entre 10 e 1.000",
          fileTooLarge:
            "O arquivo passa do limite de 10 MB. Considere usar o processamento em segundo plano.",
        },
        unauthorized: {
          title: "Acesso negado",
          description: "Você não tem permissão para importar dados",
        },
        fileTooLarge: {
          title: "Arquivo grande demais",
          description: "O arquivo selecionado passa do limite de 10 MB",
        },
        server: {
          title: "Falha na importação",
          description:
            "Ocorreu um erro ao processar a importação. Tente de novo.",
        },
        network: {
          title: "Erro de rede",
          description: "A conexão caiu durante a importação",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para fazer esta importação",
        },
        notFound: {
          title: "Não encontrado",
          description: "Recurso de importação não encontrado",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
        conflict: {
          title: "Conflito de dados",
          description:
            "Os dados entraram em conflito com os registros existentes",
        },
      },
      success: {
        title: "Importação concluída",
        description: "Os dados do CSV foram importados",
      },
    },
  },
  enum: {
    status: {
      pending: {
        label: "Pendente",
        description: "A tarefa está na fila",
      },
      processing: {
        label: "Em processamento",
        description: "O sistema está processando a tarefa",
      },
      completed: {
        label: "Concluída",
        description: "A tarefa terminou com sucesso",
      },
      failed: {
        label: "Com falha",
        description: "Ocorreu um erro na tarefa",
      },
      cancelled: {
        label: "Cancelada",
        description: "O usuário cancelou a tarefa",
      },
      paused: {
        label: "Pausada",
        description: "O processamento da tarefa está em pausa",
      },
    },
    domain: {
      leads: {
        label: "Leads",
        description: "Clientes em potencial e contatos comerciais",
      },
      contacts: {
        label: "Contatos",
        description: "Dados de contato e agenda",
      },
      businessData: {
        label: "Dados empresariais",
        description: "Informações e perfis de empresas",
      },
      emails: {
        label: "Listas de e-mail",
        description: "Listas e campanhas de e-mail marketing",
      },
      users: {
        label: "Usuários",
        description: "Usuários do sistema e dados das contas",
      },
      templates: {
        label: "Modelos",
        description: "Modelos e conteúdo de e-mails",
      },
    },
    format: {
      csv: {
        label: "Arquivo CSV",
        description: "Valores separados por vírgula (formato mais comum)",
      },
      xlsx: {
        label: "Arquivo do Excel",
        description: "Planilha do Microsoft Excel",
      },
      json: {
        label: "Arquivo JSON",
        description: "Dados no formato JavaScript Object Notation",
      },
      tsv: {
        label: "Arquivo TSV",
        description: "Valores separados por tabulação",
      },
    },
    processing: {
      immediate: {
        label: "Processar agora",
        description: "Processe o arquivo imediatamente (opção mais rápida)",
      },
      background: {
        label: "Em segundo plano",
        description: "Processe em segundo plano (para arquivos grandes)",
      },
      scheduled: {
        label: "Agendar para depois",
        description: "Marque um horário para o processamento",
      },
    },
    errorType: {
      validation: {
        label: "Erro de validação",
        description: "Os dados não seguem o formato ou as regras exigidas",
      },
      duplicate: {
        label: "Dados duplicados",
        description: "O registro já existe no sistema",
      },
      format: {
        label: "Erro de formato",
        description: "O formato é inválido ou o arquivo está corrompido",
      },
      processing: {
        label: "Erro de processamento",
        description: "Ocorreu um erro durante o processamento dos dados",
      },
      system: {
        label: "Erro no sistema",
        description: "Erro interno do sistema",
      },
    },
    batchSize: {
      small: {
        label: "Pequeno (50)",
        description: "Para testes ou importações pequenas",
      },
      medium: {
        label: "Médio (100)",
        description: "Recomendado para a maioria das importações",
      },
      large: {
        label: "Grande (250)",
        description: "Para arquivos grandes com dados simples",
      },
      xlarge: {
        label: "Extragrande (500)",
        description: "Para arquivos muito grandes (usuários avançados)",
      },
    },
  },
  nextSteps: {
    reviewErrors:
      "Confira os detalhes dos erros para descobrir o que deu errado",
    checkDuplicates: "Considere mudar o que fazer com as duplicatas",
    reviewLeads:
      "Confira os leads importados na seção de gerenciamento de leads",
    startCampaign:
      "Considere iniciar uma campanha de e-mail para os novos leads",
    reviewContacts: "Confira os contatos importados na seção de contatos",
    organizeContacts: "Organize seus contatos com grupos ou etiquetas",
    reviewImported: "Confira os dados importados na seção correspondente",
    monitorProgress: "Acompanhe o progresso no histórico de tarefas",
    checkJobsList: "Veja os detalhes do status na lista de tarefas",
  },
  errors: {
    cancel: {
      server: "Falha ao cancelar a tarefa de importação",
    },
    retry: {
      server: "Falha ao executar a tarefa de importação de novo",
    },
    delete: {
      server: "Falha ao excluir a tarefa de importação",
    },
    status: {
      server: "Falha ao consultar o status da tarefa",
    },
  },
  error: {
    default: "Ocorreu um erro",
  },
  enums: {
    csvImportJobStatus: {
      pending: "Pendente",
      processing: "Em processamento",
      completed: "Concluída",
      failed: "Com falha",
    },
    csvImportJobAction: {
      retry: "Tentar de novo",
      delete: "Excluir",
      stop: "Interromper",
    },
    importMode: {
      createOnly: "Só criar",
      updateOnly: "Só atualizar",
      createOrUpdate: "Criar ou atualizar",
      skipDuplicates: "Ignorar duplicatas",
    },
    importFormat: {
      csv: "CSV",
      tsv: "TSV",
      json: "JSON",
    },
    importProcessingType: {
      immediate: "Imediato",
      chunked: "Em lotes",
      scheduled: "Agendado",
    },
    importErrorType: {
      validationError: "Erro de validação",
      duplicateEmail: "E-mail duplicado",
      invalidFormat: "Formato inválido",
      missingRequiredField: "Campo obrigatório ausente",
      processingError: "Erro de processamento",
      systemError: "Erro no sistema",
    },
    batchProcessingStatus: {
      pending: "Pendente",
      processing: "Em processamento",
      completed: "Concluída",
      failed: "Com falha",
      retrying: "Tentando de novo",
    },
    importPriority: {
      low: "Baixa",
      normal: "Normal",
      high: "Alta",
      urgent: "Urgente",
    },
    importSource: {
      webUpload: "Envio pelo site",
      apiUpload: "Envio pela API",
      scheduledImport: "Importação agendada",
      bulkOperation: "Operação em massa",
    },
    csvDelimiter: {
      comma: "Vírgula",
      semicolon: "Ponto e vírgula",
      tab: "Tabulação",
      pipe: "Barra vertical",
    },
    importValidationLevel: {
      strict: "Rigorosa",
      moderate: "Moderada",
      lenient: "Flexível",
    },
    importNotificationType: {
      email: "E-mail",
      inApp: "No app",
      webhook: "Webhook",
      none: "Nenhuma",
    },
    leadStatus: {
      new: "Novo",
      pending: "Pendente",
      campaignRunning: "Campanha em andamento",
      websiteUser: "Usuário do site",
      newsletterSubscriber: "Inscrito na newsletter",
      inContact: "Em contato",
      signedUp: "Conta criada",
      subscriptionConfirmed: "Assinatura confirmada",
      unsubscribed: "Inscrição cancelada",
      bounced: "E-mail devolvido",
      invalid: "Inválido",
    },
    emailCampaignStage: {
      notStarted: "Não iniciada",
      initial: "Primeiro contato",
      followup1: "1º retorno",
      followup2: "2º retorno",
      followup3: "3º retorno",
      nurture: "Manutenção do contato",
      reactivation: "Reativação",
    },
    leadSource: {
      website: "Site",
      socialMedia: "Redes sociais",
      emailCampaign: "Campanha de e-mail",
      referral: "Indicação",
      csvImport: "Importação de CSV",
    },
  },
  countries: {
    ...regionalCountryNames("pt"),
    global: "Global",
    de: "Alemanha",
    pl: "Polônia",
    fr: "França",
    us: "Estados Unidos",
  },
  languages: {
    it: "Italiano",
    es: "Espanhol",
    sk: "Eslovaco",
    hi: "Hindi",
    pt: "Português",
    id: "Indonésio",
    en: "Inglês",
    de: "Alemão",
    pl: "Polonês",
    fr: "Francês",
  },
};
