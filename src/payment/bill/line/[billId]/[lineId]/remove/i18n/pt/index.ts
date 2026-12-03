import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Faturamento",
  tags: {
    payment: "pagamento",
    bill: "conta a pagar",
    lines: "itens",
  },
  post: {
    title: "Remover item da conta a pagar",
    titleShort: "Remover item",
    description:
      "Remova um item do rascunho de uma conta a pagar a um fornecedor",
    form: {
      title: "Remover item",
      description: "Remove este item do rascunho.",
    },
    response: {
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
        description:
          "Só é possível remover este item enquanto a conta a pagar estiver em um rascunho editável.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas",
      },
    },
    success: {
      title: "Sucesso",
      description: "O item da conta a pagar foi removido.",
    },
  },
  billId: {
    label: "Conta a pagar a fornecedor",
    description: "Conta a pagar da qual o item será removido",
  },
  lineId: {
    label: "ID do item",
    description: "ID do item a remover",
    placeholder: "Digite o ID do item",
  },
  widget: {
    verifying: "Verificando o item selecionado…",
    unavailable:
      "Este item já não pode ser removido. Reabra o rascunho e confira os itens atuais.",
    lineGross: "Valor bruto do item: {{amount}}",

    back: "Voltar",
    submit: "Remover item",
    warning:
      "O item será removido de forma definitiva e o total do rascunho será recalculado.",
    confirm: "Remover item",
    removed: "Item removido",
  },
};
