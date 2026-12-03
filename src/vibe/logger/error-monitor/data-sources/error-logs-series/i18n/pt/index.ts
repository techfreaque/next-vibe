import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  enums: {
    metric: {
      occurrences: "Ocorrências",
      distinct: "Classes de erro registradas",
      new: "Novas classes de erro",
      openBacklog: "Pendências em aberto",
    },
    level: {
      all: "Erros e avisos",
      error: "Só erros",
      warn: "Só avisos",
    },
  },
  post: {
    title: "Série de registros de erro",
    titleShort: "Registros de erro",
    description:
      "Volume de registros de erro ao longo do tempo. As ocorrências e as classes registradas vêm da contagem por dia, com histórico desde 2026-11-22. A métrica de novas classes conta os primeiros registros. A cada execução do grafo, o sistema registra quantos casos seguem sem resolução.",
    fields: {
      resolution: {
        label: "Resolução",
        description:
          "Intervalo de cálculo. A contagem de ocorrências e classes registradas tem resolução mínima de um dia.",
      },
      range: {
        label: "Período de análise",
        description: "Intervalo de tempo da consulta",
      },
      lookback: {
        label: "Barras anteriores",
        description: "Barras adicionais antes do início do intervalo",
      },
      metric: {
        label: "Métrica",
        description:
          "Contagem de ocorrências, classes registradas, novas classes ou pendências em aberto",
      },
      level: {
        label: "Nível",
        description: "Erros, avisos ou ambos",
      },
      result: {
        label: "Quantidade de registros de erro",
        description: "Série temporal de saída",
      },
      meta: {
        label: "Metadados",
        description: "Metadados da execução do nó",
      },
    },
    success: {
      title: "Série de registros de erro calculada",
      description: "Série de registros de erro disponível",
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
      server: { title: "Erro no servidor", description: "Falha na consulta" },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      validation: {
        title: "Falha na validação",
        description: "Parâmetros inválidos na solicitação",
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
