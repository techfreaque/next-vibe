import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Conta",
  tags: {
    remoteConnection: "Conexão remota",
  },
  patch: {
    title: "Renomear esta instância",
    titleShort: "Renomear instância",
    description: "Altere o nome de exibição da sua instância",
    renaming: "Renomeando…",
    newInstanceId: {
      label: "Novo nome da instância",
      description:
        "As instâncias conectadas veem este servidor com esse nome. Escolha um nome único de até 32 caracteres.",
      placeholder: "hermes",
    },
    errors: {
      validation: {
        title: "Dados inválidos",
        description: "Os parâmetros da solicitação são inválidos",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre para renomear esta instância",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para renomear esta instância",
      },
      notFound: {
        title: "Não encontrado",
        description: "Identidade da instância não encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível renomear a instância",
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
      title: "Instância renomeada",
      description: "A instância já está com o novo nome",
    },
  },
};
