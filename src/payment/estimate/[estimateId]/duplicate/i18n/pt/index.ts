import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Orçamentos",
  tags: { payment: "pagamento", estimate: "orçamento" },
  post: {
    title: "Duplicar orçamento",
    titleShort: "Duplicar orçamento",
    description: "Copie este orçamento para um novo rascunho",
    form: {
      title: "Duplicar orçamento",
      description: "Copie este orçamento para um novo rascunho",
    },
    response: {
      success: "Sucesso",
      message: "Mensagem de status",
      newEstimateId: "Novo orçamento",
      estimateNumber: "Número do novo orçamento",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Erro interno do servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      forbidden: { title: "Acesso negado", description: "Acesso negado" },
      notFound: {
        title: "Não encontrado",
        description: "Orçamento não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "O status atual não permite esta ação",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas",
      },
    },
    success: {
      title: "Orçamento duplicado",
      description: "Novo rascunho de orçamento criado",
    },
  },
  estimateId: {
    label: "ID do orçamento",
    description: "Orçamento a duplicar",
  },
  widget: {
    cancel: "Cancelar",
    loading: "Carregando orçamento",
    total: "Total",
    created: "Rascunho {{number}} criado com os mesmos itens.",
    back: "Voltar",
    submit: "Duplicar orçamento",
    viewDuplicate: "Abrir a cópia",
    duplicateNote:
      "O novo rascunho terá os mesmos itens e dados do orçamento original.",
  },
};
