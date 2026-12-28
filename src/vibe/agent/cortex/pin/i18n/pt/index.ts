import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Usar um arquivo da memória como regra em todas as conversas",
    titleShort: "Fixar",
    dynamicTitle: "Usar {{path}} como regra em todas as conversas",
    unpinTitle: "Deixar de usar {{path}} como regra em todas as conversas",
    description:
      "Carrega um arquivo de memória como regra em todas as conversas, ou para de fazer isso. Não é preciso escrever nenhum cabeçalho no arquivo.",
    tags: { cortex: "Cortex" },
    status: { loading: "Salvando...", done: "Salvo" },
    fields: {
      path: {
        label: "Arquivo",
        description: "Arquivo em /memories",
        placeholder: "/memories/context/preferences.md",
      },
      pinned: {
        label: "Carregar em todas as conversas",
        description:
          "Ligado: o arquivo vale como regra em todas as conversas. Desligado: continua salvo, mas deixa de ser regra.",
      },
    },
    response: {
      path: { content: "Arquivo" },
      pinned: { text: "Fixado" },
      pinFits: { text: "Cabe no prompt" },
      note: { content: "Nota sobre a fixação" },
    },
    submitButton: {
      label: "Salvar",
      loadingText: "Salvando...",
    },
    errors: {
      invalidPath: "Só dá para fixar arquivos em /memories.",
      validation: {
        title: "Arquivo inválido",
        description: "Este caminho não pode ser fixado",
      },
      network: {
        title: "Sem conexão",
        description: "A mudança não foi salva. Verifique sua conexão.",
      },
      unauthorized: {
        title: "Entre primeiro",
        description: "Entre na sua conta para mudar suas regras",
      },
      forbidden: {
        title: "Não permitido",
        description: "Você não pode mudar este arquivo",
      },
      notFound: {
        title: "Arquivo não encontrado",
        description: "Não há nenhum arquivo neste caminho",
      },
      server: {
        title: "Não foi salvo",
        description: "O servidor não conseguiu salvar a mudança",
      },
      unknown: {
        title: "Não foi salvo",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Mudanças não salvas",
        description: "Salve ou descarte suas mudanças primeiro",
      },
      conflict: {
        title: "Conflito",
        description: "O arquivo mudou ao mesmo tempo. Tente de novo.",
      },
    },
    success: {
      title: "Salvo",
      description: "A mudança vale a partir da próxima mensagem",
    },
  },
};
