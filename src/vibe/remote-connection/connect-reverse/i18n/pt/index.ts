import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Conta",
  tags: {
    remoteConnection: "Conexão remota",
  },
  post: {
    title: "Registrar instância local",
    titleShort: "Registrar instância",
    description:
      "A instância local chama este endpoint durante a conexão para se registrar na nuvem",
    instanceId: {
      label: "Nome da instância",
      description: "Identificador único da instância local",
      placeholder: "hermes",
      validation: {
        invalid: "Use apenas letras minúsculas, números e hifens",
      },
    },
    localUrl: {
      label: "URL local",
      description: "URL do aplicativo da instância local",
      placeholder: "http://localhost:3000",
      validation: {
        required: "Informe a URL local",
        invalid: "Informe uma URL válida",
      },
    },
    reverseToken: {
      label: "Token da conexão reversa",
      description:
        "Token JWT para a instância remota se autenticar nesta instância",
    },
    reverseLeadId: {
      label: "ID do lead da conexão reversa",
      description: "ID do lead usado na conexão reversa",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira seus dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Entre na sua conta",
        description: "Entre na sua conta para registrar uma instância",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para registrar uma instância",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao registrar a instância",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações que ainda não salvou",
      },
      conflict: {
        title: "ID de instância já cadastrado",
        description:
          "Sua conta já tem uma instância com esse ID. Escolha outro.",
      },
    },
    success: {
      title: "Instância registrada",
      description: "A instância local já está registrada",
    },
  },
};
