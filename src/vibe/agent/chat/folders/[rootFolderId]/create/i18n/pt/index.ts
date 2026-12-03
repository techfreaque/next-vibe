import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    folders: "Pastas",
  },
  title: "Criar pasta",
  titleShort: "Nova pasta",
  description: "Crie uma pasta",
  config: {
    folders: {
      private: "Conversas privadas",
      shared: "Conversas compartilhadas",
      public: "Conversas públicas",
      incognito: "Conversas anônimas",
    },
  },
  sections: {
    folder: {
      title: "Detalhes da pasta",
      description: "Dados básicos da pasta",
      rootFolderId: {
        label: "Pasta raiz",
        description: "Pasta raiz (private, shared, public, incognito)",
      },
      name: {
        label: "Nome da pasta",
        description: "Nome da pasta",
      },
      icon: {
        label: "Ícone",
        description: "Ícone da pasta (nome de ícone lucide ou si)",
      },
      color: {
        label: "Cor",
        description: "Cor em hexadecimal para identificar a pasta",
      },
      parentId: {
        label: "Pasta superior",
        description: "ID da pasta superior para criar subpastas",
      },
    },
  },
  response: {
    title: "Pasta criada",
    description: "Detalhes da nova pasta",
    folder: {
      title: "Pasta",
      id: { content: "ID da pasta" },
      userId: { content: "ID do usuário" },
      rootFolderId: { content: "Pasta raiz" },
      name: { content: "Nome da pasta" },
      icon: { content: "Ícone" },
      color: { content: "Cor" },
      parentId: { content: "ID da pasta superior" },
      expanded: { content: "Estado de expansão" },
      sortOrder: { content: "Ordem de exibição" },
      createdAt: { content: "Data de criação" },
      updatedAt: { content: "Última atualização" },
    },
  },
  errors: {
    validation: {
      title: "Erro de validação",
      description: "Os dados da pasta são inválidos",
    },
    unauthorized: {
      title: "Acesso não autorizado",
      description: "Entre na sua conta para criar pastas",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Você não tem permissão para criar pastas",
      incognitoNotAllowed: "Não é possível criar pastas anônimas no servidor",
    },
    notFound: {
      title: "Não encontrado",
      description: "Não encontramos o recurso solicitado",
    },
    server: {
      title: "Erro no servidor",
      description: "Ocorreu um erro ao criar a pasta",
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
      description: "Você tem alterações pendentes",
    },
    conflict: {
      title: "Conflito",
      description: "Já existe uma pasta com este nome",
    },
  },
  backButton: {
    label: "Voltar",
  },
  submitButton: {
    label: "Criar pasta",
    loadingText: "Criando…",
  },
  success: {
    title: "Sucesso",
    description: "Pasta criada",
  },
};
