import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    folderContents: "Conteúdo da pasta",
  },
  config: {
    folders: {
      private: "Privada",
      shared: "Compartilhada",
      public: "Pública",
      background: "Segundo plano",
      incognito: "Anônimo",
      remote: "Remoto",
    },
  },
  enums: {
    userRole: {
      public: "Público",
      customer: "Cliente",
      partnerAdmin: "Administrador do parceiro",
      partnerEmployee: "Funcionário do parceiro",
      admin: "Administrador",
    },
    threadStatus: {
      active: "Ativa",
      archived: "Arquivada",
      deleted: "Excluída",
    },
  },
  get: {
    title: "Consultar conteúdo da pasta",
    titleShort: "Conteúdo da pasta",
    description:
      "Consulte pastas e conversas de um mesmo nível em uma só lista.",
    rootFolderId: {
      label: "Pasta raiz",
      description: "Pasta raiz (privada, compartilhada, pública etc.)",
    },
    subFolderId: {
      label: "Subpasta",
      description: "ID da subpasta (null para o nível raiz)",
    },
    threadIds: {
      label: "IDs das conversas",
      description:
        "Filtre por IDs de conversas específicas (para resultados de busca).",
    },
    response: {
      items: {
        item: {
          type: { content: "Tipo de item" },
          sortOrder: { content: "Ordem de exibição" },
          // Folder fields
          id: { content: "ID" },
          userId: { content: "ID do usuário" },
          rootFolderId: { content: "Pasta raiz" },
          name: { content: "Nome" },
          icon: { content: "Ícone" },
          color: { content: "Cor" },
          parentId: { content: "Pasta superior" },
          expanded: { content: "Expandida" },
          canManage: { content: "Pode gerenciar" },
          canCreateThread: { content: "Pode criar conversas" },
          canModerate: { content: "Pode moderar" },
          canDelete: { content: "Pode excluir" },
          canManagePermissions: { content: "Pode gerenciar permissões" },
          // Thread fields
          title: { content: "Título da conversa" },
          folderId: { content: "Pasta" },
          status: { content: "Status" },
          preview: { content: "Prévia" },
          pinned: { content: "Fixada" },
          archived: { content: "Arquivada" },
          canEdit: { content: "Pode editar" },
          canPost: { content: "Pode publicar" },
          streamingState: { content: "Estado da transmissão" },
          activeShareCount: { content: "Links de compartilhamento ativos" },
          lastSharedAt: { content: "Último compartilhamento" },
          createdAt: { content: "Criação" },
          updatedAt: { content: "Atualização" },
        },
      },
      rootFolderPermissions: {
        title: "Permissões da pasta raiz",
        description: "Permissões da pasta raiz",
        canCreateThread: { content: "Pode criar conversas" },
        canCreateFolder: { content: "Pode criar pastas" },
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "O ID da pasta é inválido.",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre para ver o conteúdo da pasta.",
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
        description: "Ocorreu um erro ao carregar o conteúdo da pasta.",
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
        description: "Ocorreu um conflito ao processar sua solicitação.",
      },
    },
    success: {
      title: "Sucesso",
      description: "O conteúdo da pasta foi carregado.",
    },
    backButton: {
      label: "Voltar",
    },
  },
};
