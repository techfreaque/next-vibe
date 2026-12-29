import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Orçamentos",
  tags: { payment: "pagamento", estimate: "orçamento", invoice: "fatura" },
  post: {
    title: "Converter orçamento em fatura",
    titleShort: "Converter em fatura",
    description: "Converta um orçamento aceito em rascunho de fatura",
    form: {
      title: "Converter em fatura",
      description: "Converta este orçamento em fatura",
    },
    response: {
      success: "Convertido em fatura",
      message: "Mensagem de status",
      invoiceId: "ID da fatura criada",
    },
    errors: {
      orderExists:
        "Não há nada a faturar no pedido {{orderNumber}}: produtos são faturados após a entrega. Abra o pedido para ver o que falta.",
      reconcile:
        "Os itens salvos não batem com o total do orçamento. Duplique o orçamento para revisar e corrigir o rascunho.",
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
        description:
          "Só é possível gerar uma fatura de um orçamento enviado ou aceito.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas",
      },
    },
    success: {
      title: "Sucesso",
      description: "Orçamento convertido em fatura",
    },
  },
  estimateId: {
    label: "ID do orçamento",
    description: "Orçamento a converter",
  },
  widget: {
    back: "Voltar",
    submit: "Converter em fatura",
    converted: "Fatura criada a partir deste orçamento.",
    savedDraftNumber: "Rascunho da fatura nº {{number}} criado",
    savedDraft: "Rascunho da fatura criado",
    convertedNumber: "Conversão do orçamento {{number}}.",
    viewInvoice: "Abrir rascunho da fatura",
    convertNote:
      "Os mesmos itens vão para um rascunho de fatura, e o orçamento fica marcado como convertido.",
  },
};
