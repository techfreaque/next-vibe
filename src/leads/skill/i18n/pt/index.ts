import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Leads",
  tags: {
    leads: "Leads",
    skill: "Skill",
  },

  patch: {
    title: "Atribuir uma skill",
    titleShort: "Atribuição de skill",
    description:
      "Registra qual skill trouxe este lead (atribuição de primeiro contato)",
    skillId: {
      label: "Skill",
      description: "Escolha uma skill publicada pela comunidade.",
    },
    errors: {
      validation: {
        title: "Escolha uma skill",
        description: "Escolha uma skill publicada da comunidade.",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor. Tente novamente.",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Entre na sua conta para atualizar isso.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para atualizar este lead.",
      },
      notFound: {
        title: "Não encontrado",
        description: "O lead não foi encontrado.",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno. Tente novamente.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas.",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito.",
      },
    },
    success: {
      title: "Skill atribuída",
      description: "A skill foi registrada para este lead.",
    },
    skipped: {
      title: "Não registrada",
      description:
        "A primeira skill do visitante continua registrada. Inicie uma nova sessão se precisar verificar outra skill.",
    },
    submit: "Atribuir skill",
  },
};
