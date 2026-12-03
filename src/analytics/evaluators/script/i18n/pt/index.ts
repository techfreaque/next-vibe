import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Avaliador de scripts",
    titleShort: "Avaliar script",
    description:
      "Avalie em um ambiente isolado com o corpo da função fornecido pelo usuário",
    fields: {
      source: { label: "Origem", description: "Série temporal de entrada" },
      resolution: {
        label: "Resolução",
        description: "Intervalo de tempo do cálculo",
      },
      range: { label: "Período", description: "Período a avaliar" },
      lookback: {
        label: "Histórico prévio",
        description:
          "Barras anteriores ao início do período para inicializar o cálculo",
      },
      fn: {
        label: "Função",
        description:
          "O corpo da função recebe o array inputs e retorna SignalEvent[]",
      },
      signals: { label: "Sinais", description: "Eventos de sinal gerados" },
    },
    success: {
      title: "Script avaliado",
      description: "Eventos de sinal retornados",
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "É preciso entrar na conta",
      },
      forbidden: {
        title: "Acesso negado",
        description: "É preciso ter acesso de administrador",
      },
      server: {
        title: "Erro no servidor",
        description: "Falha ao avaliar o script",
      },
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
        description: "A solicitação falhou por um erro de rede",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve as alterações primeiro",
      },
    },
  },
};
