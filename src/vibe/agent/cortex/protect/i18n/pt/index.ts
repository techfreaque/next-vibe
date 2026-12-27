import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Proteger caminho Cortex",
    titleShort: "Proteger",
    dynamicTitle: "Proteger: {{path}}",
    description:
      "Defina protecao contra gravacao de IA para um arquivo ou pasta do Cortex. Caminhos protegidos bloqueiam edicoes de IA ou exigem confirmacao no chat.",
    tags: {
      cortex: "Cortex",
    },
    status: {
      loading: "Atualizando protecao...",
      done: "Protecao atualizada",
    },
    fields: {
      path: {
        label: "Caminho",
        description:
          "Caminho de arquivo ou pasta do Cortex (em /memories ou /documents)",
        placeholder: "/documents/rules",
      },
      protectionMode: {
        label: "Modo de protecao",
        description:
          "Nenhum permite edicoes de IA. Confirmar exige aprovacao no chat. Bloquear impede todas as edicoes de IA.",
      },
    },
    response: {
      path: {
        content: "Caminho",
      },
      protectionMode: {
        text: "Protecao",
      },
    },
    modes: {
      none: "Sem protecao",
      confirm: "Confirmar no chat",
      block: "Bloqueado para IA",
    },
    submitButton: {
      label: "Salvar protecao",
      loadingText: "Salvando...",
    },
    errors: {
      aiForbidden:
        "Ferramentas de IA nao podem alterar a protecao do Cortex. Apenas o usuario pode alterar a protecao.",
      invalidPath:
        "Apenas arquivos e pastas em /memories ou /documents podem ser protegidos.",
      validation: {
        title: "Erro de validacao",
        description: "Caminho ou modo de protecao invalido",
      },
      network: {
        title: "Erro de rede",
        description: "Erro de rede ao atualizar a protecao",
      },
      unauthorized: {
        title: "Nao autorizado",
        description: "Faca login para alterar a protecao do Cortex",
      },
      forbidden: {
        title: "Proibido",
        description: "Voce nao pode alterar a protecao deste caminho",
      },
      notFound: {
        title: "Nao encontrado",
        description: "Caminho nao encontrado",
      },
      server: {
        title: "Erro do servidor",
        description: "Falha ao atualizar a protecao",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alteracoes nao salvas",
        description: "Voce tem alteracoes nao salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Conflito ao atualizar a protecao",
      },
    },
    success: {
      title: "Protecao atualizada",
      description:
        "A protecao contra gravacao de IA foi atualizada para este caminho",
    },
  },
};
