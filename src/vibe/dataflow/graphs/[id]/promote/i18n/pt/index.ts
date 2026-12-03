import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vibe Sense",
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Promover a grafo do sistema",
    titleShort: "Promover grafo",
    description:
      "Passe um grafo de administrador para o sistema e compartilhe-o em modo somente leitura",
    fields: {
      id: { label: "ID do grafo", description: "UUID do grafo" },
    },
    response: {
      promotedId: "ID do grafo",
    },
    widget: {
      confirmDescription:
        "O grafo passará a pertencer ao sistema e ficará disponível para todos os usuários. A versão atual do sistema com esse slug será desativada. Para desfazer a mudança, promova outra versão.",
      promotedIdLabel: "ID do grafo promovido:",
      viewButton: "Ver",
    },
    success: {
      title: "Grafo promovido",
      description: "O grafo agora pertence ao sistema",
    },
    errors: {
      unauthorized: {
        title: "Login necessário",
        description: "Entre para continuar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você precisa de acesso de administrador",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível promover o grafo",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      validation: {
        title: "Dados inválidos",
        description: "Parâmetros inválidos",
      },
      notFound: {
        title: "Não encontrado",
        description: "Grafo não encontrado",
      },
      conflict: { title: "Conflito", description: "Conflito no recurso" },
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
