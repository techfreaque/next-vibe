import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Ver imagem",
    titleShort: "Ver imagem",
    description:
      "Veja de novo uma captura de tela ou imagem que já apareceu na conversa.",
    aiDescription:
      "Abra uma imagem já capturada pela URL em que ela está armazenada. Use este recurso para rever uma captura de tela ou imagem de uma etapa anterior da conversa. Copie os caminhos de arquivo caractere por caractere de um imageUrl, videoUrl, audioUrl ou fileUrl que foi mostrado; nunca digite nem reconstrua um ID de arquivo.",
    dynamicTitle: "Ver: {{url}}",
    url: {
      label: "URL da imagem",
      description: "URL em que a imagem está armazenada",
      placeholder: "https://...",
    },
    response: {
      url: "URL da imagem",
    },
    errors: {
      validation_failed: {
        title: "Dados inválidos",
        description: "A URL informada é inválida",
      },
      network_error: {
        title: "Erro de rede",
        description: "Não foi possível carregar a imagem",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Você não tem autorização para ver esta imagem",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para ver esta imagem",
      },
      too_large: {
        title: "Imagem grande demais",
        description:
          "Esta imagem tem mais de {{limit}} MB e não foi carregada. Anexe o arquivo direto no chat ou use uma versão menor.",
      },
      not_found: {
        title: "Imagem não encontrada",
        description: "Não encontramos uma imagem na URL informada",
      },
      server_error: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown_error: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsaved_changes: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito",
      },
    },
    success: {
      title: "Imagem carregada",
      description: "A imagem está disponível",
    },
  },
  tags: {
    vision: "Visão",
    ai: "IA",
  },
};
