import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    folders: "Pastas",
  },

  patch: {
    title: "Renomear pasta",
    titleShort: "Renomear pasta",
    description: "Altere o nome de uma pasta existente",
    id: {
      label: "ID da pasta",
      description: "Identificador único da pasta que você quer renomear",
    },
    name: {
      label: "Nome",
      description: "Novo nome da pasta",
    },
    icon: {
      label: "Ícone",
      description: "Nome do ícone no Lucide ou no Simple Icons",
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
        description: "Entre na sua conta para renomear pastas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para renomear esta pasta",
      },
      notFound: {
        title: "Pasta não encontrada",
        description: "Não encontramos a pasta que você quer renomear",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível renomear a pasta",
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
        description: "Já existe uma pasta com esse nome",
      },
    },
    success: {
      title: "Sucesso",
      description: "Pasta renomeada",
    },
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      label: "Renomear",
      loadingText: "Renomeando...",
    },
  },
};
