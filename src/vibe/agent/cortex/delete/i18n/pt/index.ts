import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  delete: {
    title: "Excluir",
    titleShort: "Excluir arquivo",
    description: "Exclui um arquivo ou uma pasta de forma definitiva.",
    dynamicTitle: "Excluído: {{path}}",
    status: {
      loading: "Excluindo...",
      done: "Excluído",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Caminho",
        description: "O que você quer excluir",
      },
      recursive: {
        label: "Incluir conteúdo",
        description: "Exclui também tudo o que estiver dentro",
      },
    },
    submitButton: {
      label: "Excluir",
      loadingText: "Excluindo...",
    },
    response: {
      path: { content: "Caminho" },
      nodesDeleted: { text: "Excluído" },
    },
    errors: {
      validation: {
        title: "Dados inválidos",
        description: "Confira o caminho",
      },
      network: {
        title: "Sem conexão",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre para continuar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não pode excluir este item",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhum item neste caminho",
      },
      server: { title: "Erro no servidor", description: "Algo deu errado" },
      unknown: { title: "Erro", description: "Algo deu errado" },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve ou descarte as alterações primeiro",
      },
      conflict: {
        title: "Pasta não vazia",
        description: "A pasta ainda tem itens. Marque “Incluir conteúdo”.",
      },
    },
    success: {
      title: "Excluído",
      description: "Item excluído",
    },
  },
};
