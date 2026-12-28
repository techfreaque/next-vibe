import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Buscar",
    titleShort: "Buscar arquivos",
    description:
      "Encontre arquivos pelo nome, conversas pelo título e documentos, memórias e skills pelo texto. A busca também inclui a mensagem que acompanhou o arquivo enviado e o texto de arquivos em formatos compatíveis.",
    dynamicTitle: "Busca: {{query}}",
    status: {
      loading: "Buscando...",
      done: "Resultados encontrados",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      query: {
        label: "Buscar",
        description: "O que você quer encontrar",
      },
      path: {
        label: "Na pasta",
        description: "Busque apenas nesta pasta (por padrão, busca em todas)",
      },
      maxResults: {
        label: "Limite",
        description: "Número de resultados (padrão: 20)",
      },
    },
    submitButton: {
      label: "Buscar",
      loadingText: "Buscando...",
    },
    noResults: "Nenhum resultado encontrado",
    response: {
      coverage: { content: "Lido nesta conversa" },
      query: { content: "Busca realizada" },
      results: {
        path: { content: "Caminho" },
        name: { content: "Nome" },
        nodeType: { text: "Tipo" },
        excerpt: { content: "Correspondência" },
        score: { text: "Pontuação" },
        match: { text: "Correspondência" },
        updatedAt: { content: "Data da atualização" },
      },
      total: { text: "Resultados encontrados" },
      complete: {
        text: "Completo",
        partial: "Há mais arquivos correspondentes",
      },
      searchMode: { text: "Modo" },
    },
    errors: {
      validation: {
        title: "Entrada inválida",
        description: "Confira o texto da busca",
      },
      network: {
        title: "Offline",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Você precisa entrar",
        description: "Entre primeiro",
      },
      forbidden: {
        title: "Sem acesso",
        description: "Você não pode fazer buscas aqui",
      },
      notFound: { title: "Não encontrado", description: "A pasta não existe" },
      server: { title: "Erro no servidor", description: "Algo deu errado" },
      unknown: { title: "Erro", description: "Algo deu errado" },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve ou descarte as alterações primeiro",
      },
      conflict: { title: "Conflito", description: "Tentar de novo" },
    },
    success: {
      title: "Concluído",
      description: "Busca concluída",
    },
  },
};
