import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Status do Pulse",
  tags: {
    status: "Status",
  },
  get: {
    title: "Status do Pulse",
    titleShort: "Status do Pulse",
    description: "Confira as execuções do Pulse e a taxa de sucesso.",
    container: {
      title: "Estado do Pulse",
      description:
        "Acompanhe o funcionamento e as estatísticas de execução do Pulse",
    },
    widget: {
      refresh: "Atualizar",
      noData: "Ainda não há execuções",
    },
    fields: {
      status: {
        title: "Status",
        label: "Status do Pulse",
        description: "Estado atual de funcionamento do Pulse",
      },
      lastPulseAt: {
        title: "Data e hora da última execução do Pulse",
        label: "Última execução",
        description: "Data e hora da última execução do Pulse",
      },
      successRate: {
        title: "Taxa de sucesso",
        label: "Taxa de sucesso",
        description: "Porcentagem de execuções do Pulse concluídas sem erros",
      },
      totalExecutions: {
        title: "Total de execuções",
        label: "Total de execuções",
        description: "Número total de execuções do Pulse",
      },
    },
    examples: {
      basic: {
        title: "Consulta básica de status",
      },
      success: {
        title: "Resposta de status bem-sucedida",
      },
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "É preciso entrar na conta",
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
        description: "Ocorreu um conflito de dados",
      },
      unsaved: {
        title: "Alterações não salvas",
        description: "Há alterações que ainda não foram salvas",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos na solicitação",
      },
    },
    success: {
      title: "Sucesso",
      description: "Operação concluída com sucesso",
    },
  },
};
