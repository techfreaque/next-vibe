import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Proteger caminho Cortex",
    titleShort: "Proteger",
    dynamicTitle: "Proteger: {{path}}",
    description:
      "Defina proteção contra gravação de IA para um arquivo ou pasta do Cortex. Caminhos protegidos bloqueiam edicoes de IA ou exigem confirmacao no chat.",
    tags: {
      cortex: "Cortex",
    },
    status: {
      loading: "Atualizando proteção...",
      done: "Proteção atualizada",
    },
    fields: {
      path: {
        label: "Caminho",
        description:
          "Caminho de arquivo ou pasta do Cortex (em /memories ou /documents)",
        placeholder: "/documents/rules",
      },
      protectionMode: {
        label: "Modo de proteção",
        description:
          "Escolha “Sem proteção” para permitir alterações da IA, “Confirmar” para aprová-las no chat ou “Bloqueado” para impedi-las.",
      },
    },
    response: {
      path: {
        content: "Caminho",
      },
      protectionMode: {
        text: "Proteção",
      },
    },
    modes: {
      none: "Sem proteção",
      confirm: "Confirmar",
      block: "Bloqueado",
    },
    submitButton: {
      label: "Salvar proteção",
      loadingText: "Salvando...",
    },
    errors: {
      invalidPath:
        "Apenas arquivos e pastas em /memories ou /documents podem ser protegidos.",
      validation: {
        title: "Erro de validação",
        description: "Caminho ou modo de proteção inválido",
      },
      network: {
        title: "Erro de rede",
        description: "Erro de rede ao atualizar a proteção",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Faça login para alterar a proteção do Cortex",
      },
      forbidden: {
        title: "Proibido",
        description: "Você não pode alterar a proteção deste caminho",
      },
      notFound: {
        title: "Não encontrado",
        description: "Caminho não encontrado",
      },
      server: {
        title: "Erro do servidor",
        description: "Falha ao atualizar a proteção",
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
        description: "Conflito ao atualizar a proteção",
      },
    },
    success: {
      title: "Proteção atualizada",
      description:
        "A proteção contra gravação de IA foi atualizada para este caminho",
    },
  },
};
