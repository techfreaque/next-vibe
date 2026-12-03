import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    vibeSense: "vibe-sense",
  },
  post: {
    title: "Assinaturas ativas",
    titleShort: "Assinaturas ativas",
    description:
      "Conta as assinaturas que continuam ativas no fim de cada intervalo, inclusive as que estão com pagamento atrasado. Sessões de pagamento incompletas e contas de administrador ficam de fora.",
    fields: {
      resolution: {
        label: "Resolução",
        description: "Intervalo usado no cálculo",
      },
      range: {
        label: "Período",
        description: "Período da consulta",
      },
      lookback: {
        label: "Histórico adicional",
        description: "Barras adicionais antes do início do período",
      },
      result: {
        label: "Assinaturas ativas",
        description: "Série temporal de saída",
      },
      meta: {
        label: "Metadados",
        description: "Metadados da execução do nó",
      },
    },
    success: {
      title: "Total de assinaturas ativas calculado",
      description: "Série de assinaturas ativas retornada",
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
        description: "Parâmetros da solicitação inválidos",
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
