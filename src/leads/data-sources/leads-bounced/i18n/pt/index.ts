import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Leads com e-mail devolvido",
    titleShort: "Leads com devolução",
    description: "Número de leads com e-mail devolvido por intervalo de tempo",
    fields: {
      resolution: {
        label: "Resolução",
        description: "Intervalo usado no cálculo",
      },
      range: { label: "Período", description: "Período da consulta" },
      lookback: {
        label: "Histórico adicional",
        description: "Intervalos extras antes do início do período",
      },
      result: {
        label: "Leads com devolução",
        description: "Série temporal resultante",
      },
      meta: { label: "Metadados", description: "Metadados da execução do nó" },
    },
    success: {
      title: "Dados de leads com e-mail devolvido",
      description: "Série de leads com e-mail devolvido disponível",
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "É preciso se autenticar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "É preciso ter acesso de administrador",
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
