import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    vibeSense: "vibe-sense",
  },
  post: {
    title: "Cancelamentos",
    titleShort: "Cancelamentos",
    description:
      "Cancelamentos solicitados por intervalo. O acesso pode continuar até o fim do período pago (veja assinaturas encerradas). Checkouts incompletos e contas de administrador excluídos.",
    fields: {
      resolution: {
        label: "Resolução",
        description: "Período de cálculo",
      },
      range: {
        label: "Intervalo",
        description: "Intervalo de tempo a consultar",
      },
      lookback: {
        label: "Retrospecto",
        description: "Barras extras antes do início do intervalo",
      },
      result: {
        label: "Cancelamentos",
        description: "Série temporal de saída",
      },
      meta: {
        label: "Meta",
        description: "Metadados de execução do nó",
      },
    },
    success: {
      title: "Cancelamentos calculados",
      description: "Série de cancelamentos retornada",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Requer acesso de administrador",
      },
      server: {
        title: "Erro no servidor",
        description: "Falha na consulta",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      validation: {
        title: "Falha na validação",
        description: "Parâmetros de solicitação inválidos",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Conflito",
      },
      network: {
        title: "Erro de rede",
        description: "Falha na solicitação de rede",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve as alterações primeiro",
      },
    },
  },
};
