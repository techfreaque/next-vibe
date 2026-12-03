import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    folders: "Pastas",
  },

  get: {
    title: "Consultar pasta",
    titleShort: "Subpasta",
    description: "Consulte uma pasta pelo ID.",
    container: {
      title: "Pasta",
      description: "Detalhes da pasta",
    },
    id: {
      label: "ID da pasta",
      description: "Identificador único da pasta",
    },
    response: {
      folder: {
        id: { content: "ID" },
        name: { content: "Nome" },
        icon: { content: "Ícone" },
        color: { content: "Cor" },
        parentId: { content: "ID da pasta superior" },
        rootFolderId: { content: "Pasta raiz" },
        expanded: { content: "Expandida" },
        sortOrder: { content: "Ordem de exibição" },
        createdAt: { content: "Criação" },
        updatedAt: { content: "Atualização" },
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Os dados informados são inválidos",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre para ver as pastas.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para ver esta pasta.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos a pasta solicitada.",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao carregar a pasta.",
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
        description: "Você tem alterações não salvas.",
      },
      conflict: { title: "Conflito", description: "Ocorreu um conflito" },
    },
    success: { title: "Sucesso", description: "A pasta foi carregada." },
  },

  delete: {
    title: "Excluir pasta",
    titleShort: "Excluir pasta",
    description: "Exclua uma pasta pelo ID.",
    container: {
      title: "Excluir pasta",
      description: "Confirme a exclusão da pasta.",
    },
    id: {
      label: "ID da pasta",
      description: "Identificador único da pasta que você quer excluir",
    },
    response: {
      id: { content: "ID" },
      name: { content: "Nome" },
      updatedAt: { content: "Data de exclusão" },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Os dados informados são inválidos",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre para excluir pastas.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para excluir esta pasta.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos a pasta solicitada.",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao excluir a pasta.",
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
        description: "Você tem alterações não salvas.",
      },
      conflict: {
        title: "Conflito",
        description:
          "Não foi possível excluir a pasta. Pode haver itens dentro dela.",
      },
    },
    success: { title: "Sucesso", description: "A pasta foi excluída." },
    backButton: { label: "Voltar" },
    submitButton: { label: "Excluir pasta", loadingText: "Excluindo..." },
  },

  errors: {
    not_implemented_on_native:
      "{{method}} não está disponível na versão nativa.",
  },
};
