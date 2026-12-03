import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  enums: {
    source: {
      public: "Públicos (visitantes)",
      usersFree: "Gratuitos (usuários)",
      paid: "Pagos",
      gifted: "Concedidos",
      internal: "Internos (administradores)",
      unattributed: "Histórico sem origem identificada",
    },
  },
  post: {
    titleShort: "Consumo por origem",
    title: "Créditos gastos por origem",
    description:
      "Separa o consumo por quem usou os créditos e pela origem deles: públicos, gratuitos de usuários, pagos, concedidos, internos ou sem origem identificada. A soma das origens dá o consumo total.",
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
      source: {
        label: "Origem",
        description:
          "Quais créditos contar: públicos de visitantes, gratuitos de usuários conectados, pagos (assinaturas e pacotes), concedidos pela administração, internos (contas administrativas) ou históricos sem origem identificada",
      },
      result: {
        label: "Créditos gastos",
        description: "Série temporal de saída",
      },
      meta: { label: "Metadados", description: "Metadados da execução do nó" },
    },
    success: {
      title: "Créditos por origem calculados",
      description: "Série de créditos gastos por origem retornada",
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
