import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "NOT",
    titleShort: "NOT",
    description:
      "Inverte o fluxo de sinais. Se um sinal dispara na entrada, não dispara na saída e vice-versa.",
    fields: {
      signal: {
        label: "Sinal",
        description: "Fluxo de sinais de entrada a inverter",
      },
      result: {
        label: "Resultado",
        description: "Eventos de sinal invertidos na saída",
      },
    },
    success: {
      title: "Operação NOT concluída",
      description: "Eventos de sinal invertidos disponíveis",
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
        description: "Falha ao avaliar a operação NOT",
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
