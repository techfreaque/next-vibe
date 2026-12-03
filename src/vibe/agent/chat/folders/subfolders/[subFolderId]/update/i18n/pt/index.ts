import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    folders: "Pastas",
  },
  enums: {
    userRole: {
      public: "Público",
      customer: "Cliente",
      partnerAdmin: "Admin de parceiro",
      partnerEmployee: "Colaborador de parceiro",
      admin: "Admin",
    },
  },

  patch: {
    title: "Atualizar pasta",
    titleShort: "Atualizar pasta",
    description: "Atualize uma pasta existente",
    container: {
      title: "Atualizar pasta",
      description: "Modifique as propriedades da pasta",
    },
    id: {
      label: "ID da pasta",
      description: "Identificador único da pasta que você quer atualizar",
    },
    sections: {
      updates: {
        title: "Alterações da pasta",
        description: "Campos que serão atualizados",
      },
    },
    name: {
      label: "Nome",
      description: "Nome da pasta",
    },
    icon: {
      label: "Ícone",
      description: "Nome do ícone no Lucide ou no Simple Icons",
    },
    color: {
      label: "Cor",
      description: "Código hexadecimal da cor para destaque visual",
    },
    parentId: {
      label: "Pasta superior",
      description: "Mova a pasta para outra pasta superior (null para raiz)",
    },
    expanded: {
      label: "Expandida",
      description: "Define se a pasta aparece expandida na interface",
    },
    sortOrder: {
      label: "Ordem de exibição",
      description: "Ordem usada para listar as pastas",
    },
    pinned: {
      label: "Fixada",
      description: "Fixa esta pasta no topo da barra lateral",
    },
    rolesView: {
      label: "Perfis de visualização",
      description: "Perfis que podem visualizar esta pasta",
    },
    rolesManage: {
      label: "Perfis de gerenciamento",
      description: "Perfis que podem gerenciar as configurações da pasta",
    },
    rolesCreateThread: {
      label: "Perfis para criar conversas",
      description: "Perfis que podem criar conversas nesta pasta",
    },
    rolesPost: {
      label: "Perfis de envio",
      description: "Perfis que podem enviar mensagens",
    },
    rolesModerate: {
      label: "Perfis de moderação",
      description: "Perfis que podem moderar conteúdo",
    },
    rolesAdmin: {
      label: "Perfis administrativos",
      description: "Perfis com acesso administrativo completo",
    },
    response: {
      folder: {
        id: {
          content: "ID",
        },
        updatedAt: {
          content: "Atualizado em",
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
        title: "Login necessário",
        description: "Entre na sua conta para atualizar pastas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para atualizar esta pasta",
      },
      notFound: {
        title: "Pasta não encontrada",
        description: "Não encontramos a pasta solicitada",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao atualizar a pasta",
      },
      network: {
        title: "Erro de conexão",
        description: "Não foi possível se conectar ao servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações que ainda não foram salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Já existe uma pasta com este nome",
      },
    },
    success: {
      title: "Sucesso",
      description: "Pasta atualizada com sucesso",
    },
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      label: "Atualizar",
      loadingText: "Atualizando...",
    },
  },
};
