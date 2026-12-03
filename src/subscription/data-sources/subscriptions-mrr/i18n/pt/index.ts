import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    vibeSense: "vibe-sense",
  },
  post: {
    title: "MRR (USD)",
    titleShort: "MRR",
    description:
      "Receita recorrente mensal em USD aproximado ao fim de cada intervalo. Cada assinatura ativa é calculada pelo seu último pagamento confirmado; planos anuais contam 1/12. Contas de administrador excluídas.",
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
        label: "MRR (USD)",
        description: "Série temporal de saída",
      },
      meta: {
        label: "Meta",
        description: "Metadados de execução do nó",
      },
    },
    success: {
      title: "MRR calculado",
      description: "Série de MRR retornada",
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
