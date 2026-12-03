import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineRounding: "Arredondamento por item",
  category: "Orçamentos",
  tags: { payment: "pagamento", estimate: "Orçamento" },
  post: {
    title: "Consultar orçamento",
    titleShort: "Consultar orçamento",
    description: "Consulte um orçamento com todos os seus itens",
    form: {
      title: "Consultar orçamento",
      description: "Consulte um orçamento com todos os seus itens",
    },
    response: { success: "Sucesso", message: "Mensagem de status" },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "É preciso entrar na conta",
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
        description: "O status atual impede esta ação",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações que ainda não foram salvas",
      },
    },
    success: {
      title: "Sucesso",
      description: "Orçamento consultado com todos os seus itens",
    },
  },
  estimateId: {
    label: "ID do orçamento",
    description: "Orçamento ao qual a ação se aplica",
  },
  widget: {
    itemColumn: "Item",
    lineActions: "Ações",
    removeLine: "Remover",
    removeLineNamed: "Remover o item {{description}}",
    send: "Marcar como enviado",
    terms: "Condições",
    noItems: "Este orçamento ainda não tem itens.",
    addLine: "Adicionar item",
    accept: "Registrar aceite",
    decline: "Registrar recusa",
    openInvoice: "Abrir fatura",
    back: "Voltar",
    submit: "Buscar orçamento",
    estimateNumber: "Orçamento",
    valid: "Válido até",
    customer: "Cliente",
    lineItems: "Itens do orçamento",
    description: "Descrição",
    qty: "Qtd.",
    unitPrice: "Preço unitário",
    tax: "Imposto",
    total: "Total",
    subtotal: "Subtotal",
    sendEstimate: "Enviar",
    acceptEstimate: "Aceitar",
    declineEstimate: "Recusar",
    convertToInvoice: "Converter em fatura",
    duplicate: "Duplicar",
    status: {
      draft: "Rascunho",
      sent: "Enviado",
      accepted: "Aceito",
      declined: "Recusado",
      expired: "Vencido",
      converted: "Convertido",
    },
  },
};
