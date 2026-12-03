import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "SSH",

  errors: {
    localModeOnly: {
      title: "Somente no modo local",
    },
    cannotDeleteCurrentUser:
      "Não é possível excluir o usuário do processo atual",
    cannotDeleteSystemUser:
      "Não é possível excluir usuários do sistema (uid < 1000)",
    userNotFound: "Usuário não encontrado",
  },

  delete: {
    review: "Revise a conta local no diretório de usuários do Linux.",
    title: "Excluir usuário Linux",
    titleShort: "Excluir usuário",
    description: "Exclui uma conta de usuário do sistema operacional no host",
    fields: {
      removeHome: {
        label: "Remover diretório home",
        description: "Também exclui o diretório home do usuário",
        placeholder: "",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Requer acesso de administrador",
      },
      forbidden: {
        title: "Acesso negado",
        description:
          "Não é possível excluir usuários do sistema ou o usuário do processo atual",
      },
      server: {
        title: "Erro no servidor",
        description: "Falha ao excluir usuário",
      },
      notFound: {
        title: "Não encontrado",
        description: "Usuário não encontrado",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: { title: "Alterações não salvas" },
      conflict: {
        title: "Conflito",
        description: "O usuário não pode ser excluído",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      timeout: {
        title: "Tempo esgotado",
        description: "A solicitação excedeu o tempo limite",
      },
    },
    response: {
      ok: { title: "OK" },
    },
    success: {
      title: "Usuário excluído",
      description:
        "Conta de usuário do sistema operacional excluída com sucesso",
    },
  },
};
