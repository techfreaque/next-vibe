import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Orçamentos",
  tags: { payment: "pagamento", estimate: "orçamento", lines: "itens" },
  post: {
    title: "Remover item do orçamento",
    titleShort: "Remover item",
    description: "Remova um item do rascunho de um orçamento",
    form: {
      title: "Remover item do orçamento",
      description: "Remova este item do orçamento",
    },
    response: {
      estimateId: "Orçamento",
      success: "Sucesso",
      message: "Mensagem de status",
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
      notFound: { title: "Não encontrado", description: "Item não encontrado" },
      conflict: {
        title: "Conflito",
        description:
          "Só é possível remover itens de um orçamento com status DRAFT",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas",
      },
    },
    success: {
      title: "Item removido",
      description: "Item removido do orçamento",
    },
  },
  lineId: { label: "ID do item", description: "Item a remover" },
  widget: {
    lineTotal: "Total do item",
    back: "Voltar",
    submit: "Remover item",
    removed: "Item removido do orçamento.",
    confirmTitle: "Remover este item?",
    confirmDescription:
      "O item será removido do orçamento de forma definitiva e os totais serão recalculados.",
    confirmButton: "Remover",
    cancelButton: "Cancelar",
  },
};
