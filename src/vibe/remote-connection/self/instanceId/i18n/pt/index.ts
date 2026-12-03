import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Conta",
  tags: {
    remoteConnection: "Conexão remota",
  },
  get: {
    title: "ID desta instância",
    titleShort: "ID da instância",
    description:
      "Consulte o identificador da sua própria instância nesta máquina",
    instanceId: {
      label: "ID da instância",
      description: "Identificador desta instância",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre na sua conta para consultar o ID desta instância",
      },
      forbidden: {
        title: "Acesso negado",
        description:
          "Você não tem permissão para consultar o ID desta instância",
      },
      notFound: {
        title: "Não encontrado",
        description: "ID da instância não encontrado",
      },
      server: {
        title: "Erro no servidor",
        description: "Erro ao consultar o ID da instância",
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
    success: {
      title: "ID da instância",
      description: "ID desta instância localizado",
    },
  },
};
