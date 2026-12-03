import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Execução do pulso",
  tags: {
    execute: "Executar",
  },
  errors: {
    executePulse: "Não foi possível executar o pulso",
  },
  post: {
    title: "Executar pulso",
    titleShort: "Executar pulso",
    description:
      "Use o pulso para verificar o funcionamento do sistema e executar tarefas",
    container: {
      title: "Execução do pulso",
      description: "Execute o monitoramento do pulso e as tarefas agendadas",
    },
    fields: {
      dryRun: {
        label: "Simulação",
        description: "Simule a execução sem alterar os dados",
      },
      taskNames: {
        label: "Aliases de tarefas",
        description:
          "Digite o alias de um endpoint e pressione Enter. Deixe em branco para incluir todas as tarefas elegíveis.",
      },
      force: {
        label: "Forçar execução",
        description: "Execute as tarefas mesmo antes do horário previsto",
      },
      success: {
        title: "Sucesso",
      },
      message: {
        title: "Mensagem",
      },
    },
    response: {
      pulseId: "ID do pulso",
      executedAt: "Horário da execução",
      totalTasksDiscovered: "Total de tarefas encontradas",
      tasksDue: "Tarefas previstas para execução",
      tasksExecuted: "Tarefas executadas",
      tasksSucceeded: "Tarefas concluídas",
      tasksFailed: "Tarefas com falha",
      tasksSkipped: "Tarefas ignoradas",
      totalExecutionTimeMs: "Tempo total de execução (ms)",
      errors: "Erros",
      summary: "Resumo da execução",
      results: "Resultados",
      resultsDescription: "Resultados da execução das tarefas",
      taskName: "Nome da tarefa",
      success: "Sucesso",
      duration: "Duração",
      message: "Mensagem",
      executionFailed: "Falha na execução",
      dryRunSuccess: "Simulação concluída",
      executionSuccess: "Execução concluída",
    },
    examples: {
      basic: {
        title: "Execução básica do pulso",
      },
      dryRun: {
        title: "Simulação de execução",
      },
      success: {
        title: "Execução concluída",
      },
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Autenticação obrigatória",
      },
      internal: {
        title: "Erro interno",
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
      forbidden: {
        title: "Acesso negado",
        description: "Acesso negado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Houve um conflito de dados",
      },
      unsaved: {
        title: "Alterações não salvas",
        description: "Há alterações pendentes",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
    },
    success: {
      title: "Sucesso",
      description: "Operação concluída",
    },
  },
};
