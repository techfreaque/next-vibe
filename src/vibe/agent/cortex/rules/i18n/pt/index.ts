import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Regras ativas",
    titleShort: "Regras ativas",
    description:
      "Quais arquivos fixados uma conversa realmente carregou, pelo registro da última mensagem. Sem conversa: o que a próxima mensagem vai carregar.",
    tags: { cortex: "Cortex" },
    status: { loading: "Verificando as regras...", done: "Regras verificadas" },
    fields: {
      threadId: {
        label: "Conversa",
        description:
          "ID da conversa. Deixe vazio para ver o que uma conversa nova carrega.",
      },
    },
    state: {
      sent: "Estas regras foram incluídas na solicitação.",
      next: "Ainda não há registro para esta conversa. Isto é o que a próxima mensagem vai carregar.",
      upcoming: "Isto é o que a próxima mensagem vai carregar.",
      changed:
        "Seus arquivos fixados mudaram desde então. A próxima mensagem usa o estado novo.",
      none: "Nenhuma regra. Fixe um arquivo no Cortex para carregar em todas as conversas.",
      ruleChanged: "Mudou depois",
    },
    response: {
      recordedAt: { content: "Registrado em" },
      fromRecord: { text: "Pelo registro" },
      changed: { text: "Mudou depois" },
      note: { content: "Observação" },
      path: { content: "Arquivo" },
      fits: { text: "Carregado por inteiro" },
      chars: { content: "Caracteres" },
    },
    submitButton: { label: "Mostrar", loadingText: "Verificando as regras..." },
    errors: {
      validation: {
        title: "Conversa inválida",
        description: "Isto não é um ID de conversa",
      },
      network: {
        title: "Sem conexão",
        description: "Verifique sua conexão e tente de novo",
      },
      unauthorized: {
        title: "Entre primeiro",
        description: "Entre na sua conta para ver suas regras",
      },
      forbidden: {
        title: "Não permitido",
        description: "Você não pode ver estas regras",
      },
      notFound: {
        title: "Não encontrada",
        description: "Esta conversa não existe",
      },
      server: {
        title: "Não carregou",
        description: "O servidor não conseguiu carregar as regras",
      },
      unknown: {
        title: "Não carregou",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Mudanças não salvas",
        description: "Salve ou descarte suas mudanças primeiro",
      },
      conflict: {
        title: "Conflito",
        description: "Tente de novo",
      },
    },
    success: {
      title: "Regras carregadas",
      description: "Estas são as regras desta conversa",
    },
  },
};
