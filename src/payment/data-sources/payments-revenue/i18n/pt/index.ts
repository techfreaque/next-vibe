import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    vibeSense: "vibe-sense",
  },
  enums: {
    kind: {
      all: "Todos",
      pack: "Pacotes de créditos",
      subscription: "Assinaturas (novas e renovações)",
      newSubscription: "Novas assinaturas",
      renewal: "Renovações",
    },
    provider: {
      all: "Todos os processadores",
      stripe: "Stripe",
      nowpayments: "NOWPayments",
    },
  },
  post: {
    title: "Receita (USD)",
    titleShort: "Receita",
    description:
      "Valores recebidos por intervalo, estimados em USD com taxas fixas para EUR e PLN. Inclui pagamentos concluídos, mesmo com reembolso posterior, e exclui contas de administradores. Filtre pelo tipo de compra e pelo processador.",
    fields: {
      resolution: {
        label: "Resolução",
        description: "Intervalo de cálculo",
      },
      range: {
        label: "Período de análise",
        description: "Intervalo de tempo da consulta",
      },
      lookback: {
        label: "Barras anteriores",
        description: "Barras adicionais antes do início do intervalo",
      },
      result: {
        label: "Receita (USD)",
        description: "Série temporal de saída",
      },
      meta: {
        label: "Metadados",
        description: "Metadados da execução do nó",
      },
      kind: {
        label: "Tipo de compra",
        description:
          "Pacotes de créditos, assinaturas (novas e renovações) ou ambos",
      },
      provider: {
        label: "Processador",
        description: "Stripe, NOWPayments ou ambos",
      },
    },
    success: {
      title: "Receita calculada",
      description: "Série temporal da receita disponível",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "É preciso entrar na conta",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso restrito a administradores",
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
        description: "Parâmetros inválidos na solicitação",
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
