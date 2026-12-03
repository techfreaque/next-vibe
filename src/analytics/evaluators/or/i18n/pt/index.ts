import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "OR",
    titleShort: "OR",
    description: "Dispara no instante em que qualquer sinal de entrada dispara",
    fields: {
      signals: {
        label: "Fluxos de sinais",
        description: "Lista de fluxos de sinais para combinar com OR",
      },
      result: { label: "Resultado", description: "Eventos de sinal na saída" },
    },
    success: {
      title: "Operação OR concluída",
      description: "Eventos de sinal disponíveis",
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
      server: {
        title: "Erro no servidor",
        description: "Falha ao avaliar a operação OR",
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
        description: "Falha na solicitação de rede",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve as alterações primeiro",
      },
    },
  },
};
