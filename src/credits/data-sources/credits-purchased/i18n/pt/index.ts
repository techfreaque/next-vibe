import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  enums: {
    kind: {
      paid: "Pagos (pacotes e assinaturas)",
      packs: "Pacotes pagos",
      subscriptions: "Créditos de assinatura",
      gifted: "Concedidos por administradores",
    },
  },
  post: {
    titleShort: "Créditos emitidos",
    title: "Créditos emitidos (pagos e concedidos)",
    description:
      "Créditos adicionados às carteiras por categoria, em unidades de crédito: pacotes e assinaturas de compras reais ou créditos concedidos pela administração (testes, criadores e cortesia).",
    fields: {
      resolution: {
        label: "Resolução",
        description: "Intervalo usado no cálculo",
      },
      range: { label: "Período", description: "Período da consulta" },
      lookback: {
        label: "Histórico adicional",
        description: "Barras adicionais antes do início do período",
      },
      kind: {
        label: "Tipo",
        description:
          "Quais créditos contar: pacotes pagos e assinaturas, só pacotes, só assinaturas ou concessões administrativas",
      },
      result: {
        label: "Créditos emitidos",
        description: "Série temporal de saída",
      },
      meta: { label: "Metadados", description: "Metadados da execução do nó" },
    },
    success: {
      title: "Créditos comprados calculados",
      description: "Série de créditos comprados retornada",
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
      server: { title: "Erro no servidor", description: "Falha na consulta" },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      validation: {
        title: "Falha na validação",
        description: "Parâmetros da solicitação inválidos",
      },
      notFound: { title: "Não encontrado", description: "Não encontrado" },
      conflict: { title: "Conflito", description: "Conflito" },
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
