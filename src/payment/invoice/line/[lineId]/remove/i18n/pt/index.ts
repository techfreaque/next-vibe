import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Faturamento",
  tags: {
    payment: "pagamento",
    invoice: "fatura",
    lines: "itens",
  },
  post: {
    title: "Remover item da fatura",
    titleShort: "Remover item",
    description: "Remova um item do rascunho da fatura",
    form: {
      title: "Remover item",
      description: "Remove este item da fatura de forma definitiva",
    },
    response: {
      invoiceId: "Fatura",
      success: "Item removido",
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
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso negado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Item não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "A fatura precisa estar em rascunho",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas",
      },
    },
    success: {
      title: "Sucesso",
      description: "Item removido da fatura",
    },
  },
  lineId: {
    label: "ID do item",
    description: "ID do item a remover",
    placeholder: "Digite o ID do item",
  },
  widget: {
    lineActions: "Ações",
    remove: "Remover",
    removeNamed: "Remover item {{description}}",
    cancel: "Cancelar",
    lineTotal: "Total do item",
    back: "Voltar",
    submit: "Remover item",
    warning: "O item será removido da fatura de forma definitiva.",
    confirm: "Remover item",
    removed: "Item removido",
  },
};
