import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Orçamentos",
  tags: { payment: "pagamento", estimate: "orçamento" },
  post: {
    title: "Recusar orçamento",
    titleShort: "Recusar orçamento",
    description: "Marque o orçamento como recusado pelo cliente",
    form: {
      title: "Recusar orçamento",
      description: "Marque o orçamento como recusado pelo cliente",
    },
    response: { success: "Sucesso", message: "Mensagem de status" },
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
      title: "Sucesso",
      description: "Orçamento marcado como recusado pelo cliente",
    },
  },
  estimateId: { label: "ID do orçamento", description: "Orçamento a alterar" },
  widget: {
    loading: "Carregando orçamento",
    unavailable: "Só é possível recusar orçamentos já enviados.",
    total: "Total",
    back: "Voltar",
    submit: "Recusar orçamento",
    declined: "Orçamento marcado como recusado.",
    confirmTitle: "Recusar este orçamento?",
    confirmDescription:
      "O orçamento ficará marcado como recusado. A ação é irreversível.",
    confirmButton: "Recusar",
    cancelButton: "Cancelar",
  },
};
