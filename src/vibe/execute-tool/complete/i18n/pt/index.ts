import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Sistema",
  tags: {
    remoteSync: "Sincronização remota",
  },
  taskReport: {
    post: {
      title: "Relatório de tarefa",
      titleShort: "Relatório",
      description:
        "Receba resultados de tarefas executadas em instâncias remotas.",
      taskId: {
        label: "ID da tarefa",
        description: "ID da tarefa relatada",
      },
      executionId: {
        label: "ID da execução",
        description: "ID desta execução específica",
      },
      status: {
        label: "Status",
        description: "Status final da execução da tarefa",
      },
      durationMs: {
        label: "Duração (ms)",
        description: "Duração da execução em milissegundos",
      },
      summary: {
        label: "Resumo",
        description: "Resumo do resultado da execução em texto para leitura",
      },
      error: {
        label: "Erro",
        description: "Mensagem de erro em caso de falha na execução",
      },
      serverTimezone: {
        label: "Fuso horário do servidor",
        description: "Fuso horário do servidor que executa a tarefa",
      },
      executedByInstance: {
        label: "Executado por",
        description: "ID da instância que executou a tarefa",
      },
      output: {
        label: "Resultado",
        description: "Dados estruturados do resultado da tarefa",
      },
      startedAt: {
        label: "Início",
        description: "Data e hora de início da execução no formato ISO",
      },
      wakeUpContext: {
        label: "Contexto de retomada",
        description:
          "O relatório devolve o contexto de retomada enviado na solicitação original. Assim, quem solicitou pode retomar a conversa sem um registro local da tarefa.",
      },
      processed: {
        label: "Processado",
        description: "Indica se o relatório foi aceito",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Dados do relatório inválidos",
        },
        unauthorized: {
          title: "Acesso não autorizado",
          description: "É preciso entrar na conta",
        },
        internal: {
          title: "Erro de processamento",
          description: "Ocorreu um erro ao processar o relatório",
        },
        notOwner: {
          title:
            "Esta tarefa pertence a outro usuário. Só a execução dona dela pode reportá-la.",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para enviar relatórios",
        },
        notFound: {
          title: "Não encontrado",
          description: "Tarefa não encontrada",
        },
        network: {
          title: "Erro de rede",
          description: "Não foi possível acessar o endpoint de relatório",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsaved: {
          title: "Alterações não salvas",
          description: "Há alterações pendentes",
        },
        conflict: {
          title: "Conflito",
          description: "Conflito no relatório",
        },
      },
      success: {
        title: "Relatório aceito",
        description: "Relatório da tarefa processado",
      },
    },
  },
};
