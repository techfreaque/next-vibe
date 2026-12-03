import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    folders: "Pastas",
  },

  get: {
    title: "Consultar permissões da pasta raiz",
    titleShort: "Acesso à pasta",
    description: "Calcule as permissões de uma pasta raiz",
    container: {
      title: "Permissões da pasta raiz",
      description: "Veja as permissões de pastas raiz",
    },
    rootFolderId: {
      label: "Pasta raiz",
      description: "ID da pasta raiz cujas permissões você quer consultar",
      options: {
        private: "Privado",
        shared: "Compartilhado",
        public: "Público",
        background: "Segundo plano",
        incognito: "Anônimo",
        remote: "Remoto",
      },
    },
    response: {
      canCreateThread: {
        content: "Pode criar conversa",
      },
      canCreateFolder: {
        content: "Pode criar pasta",
      },
    },
    success: {
      title: "Sucesso",
      description: "Permissões da pasta raiz consultadas",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "ID da pasta raiz inválido",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Entre para consultar as permissões",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para acessar este recurso",
      },
      notFound: {
        title: "Não encontrado",
        description: "Pasta raiz não encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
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
        description: "Ocorreu um conflito",
      },
    },
  },
};
