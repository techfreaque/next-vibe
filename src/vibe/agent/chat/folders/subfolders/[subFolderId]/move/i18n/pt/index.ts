import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    folders: "Pastas",
  },

  patch: {
    title: "Mover pasta",
    titleShort: "Mover pasta",
    description: "Mova uma pasta para outra pasta",
    id: {
      label: "ID da pasta",
      description: "ID da pasta que você quer mover",
    },
    parentId: {
      label: "Pasta superior",
      description: "Mova a pasta para outra pasta superior (null para a raiz)",
    },
    response: {
      folder: {
        id: {
          content: "ID",
        },
        updatedAt: {
          content: "Data da atualização",
        },
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Os dados informados são inválidos",
        circularReference: "Uma pasta não pode ficar dentro dela mesma",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Entre para mover pastas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para mover esta pasta",
      },
      notFound: {
        title: "Não encontrado",
        description: "Pasta solicitada não encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao mover a pasta",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Não é possível mover a pasta para este local",
      },
    },
    success: {
      title: "Sucesso",
      description: "Pasta movida",
    },
    backButton: { label: "Voltar" },
    submitButton: { label: "Mover pasta", loadingText: "Movendo..." },
  },
  widget: {
    moveFolder: {
      description: "Selecione a pasta de destino",
      rootLevel: "(nível principal)",
    },
  },
};
