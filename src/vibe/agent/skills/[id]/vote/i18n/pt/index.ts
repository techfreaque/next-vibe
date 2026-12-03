import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Ferramentas de IA",
  tags: {
    skills: "habilidades",
  },
  post: {
    selectSkill: "Abra uma habilidade da comunidade para votar.",
    browseSkills: "Explorar habilidades da comunidade",
    title: "Votar na habilidade",
    titleShort: "Votar",
    description:
      "Dê um voto positivo ou negativo a uma habilidade da comunidade. Se repetir o voto, ele será removido. Se escolher a outra opção, ele será invertido.",
    dynamicTitle: "Votar em {{name}}",
    direction: {
      label: "Tipo de voto",
      description: "Escolha up (útil) ou down (pouco útil).",
      up: "Voto positivo",
      down: "Voto negativo",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Solicitação inválida",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Entre para votar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não pode votar nesta habilidade",
      },
      notFound: {
        title: "Não encontrado",
        description: "Habilidade não encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao registrar seu voto",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: { title: "Conflito", description: "Ocorreu um conflito" },
    },
    success: {
      title: "Voto registrado",
      description: "Seu voto foi atualizado",
    },
    response: {
      userVote: { content: "Seu voto" },
      voteCount: { content: "Pontuação" },
      upCount: { content: "Votos positivos" },
      downCount: { content: "Votos negativos" },
      trustLevel: { content: "Nível de confiança" },
    },
    backButton: {
      label: "Voltar",
    },
    button: {
      vote: "Dar voto positivo",
      unvote: "Remover voto",
      loading: "Salvando...",
    },
    badge: {
      verified: "Verificada",
    },
  },
};
