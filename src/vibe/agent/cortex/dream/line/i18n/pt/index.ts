import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Decidir sobre uma informação de terceiros",
    titleShort: "Informação de terceiros",
    description:
      "Leve para as suas notas o que um e-mail, uma página ou uma resposta dizia, ou remova.",
    tags: { cortex: "Cortex" },
    status: { loading: "Salvando...", done: "Salvo" },
    fields: {
      id: { label: "Linha" },
      choice: { label: "O que fazer" },
    },
    choices: { fact: "Está certo", deleted: "Remover", open: "Desfazer" },
    buttons: {
      keep: "Ainda é verdade",
      outdated: "Não é mais verdade, remover",
      adopt: "Adicionar às minhas notas",
      discard: "Descartar",
    },
    response: { state: { content: "Decisão" } },
    states: { fact: "Está nas suas notas", deleted: "Removido" },
    gone: "Esta linha não existe mais.",
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Não foi possível salvar sua escolha.",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível salvar sua escolha.",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Não foi possível salvar sua escolha.",
      },
      forbidden: {
        title: "Proibido",
        description: "Não foi possível salvar sua escolha.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não foi possível salvar sua escolha.",
      },
      server: {
        title: "Erro do servidor",
        description: "Não foi possível salvar sua escolha.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Não foi possível salvar sua escolha.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Não foi possível salvar sua escolha.",
      },
      conflict: {
        title: "Conflito",
        description: "Não foi possível salvar sua escolha.",
      },
    },
    success: {
      title: "Salvo",
      description:
        "Leve para as suas notas o que um e-mail, uma página ou uma resposta dizia, ou remova.",
    },
  },
};
