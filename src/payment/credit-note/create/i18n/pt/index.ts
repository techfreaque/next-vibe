import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Faturamento",
  tags: {
    payment: "pagamento",
    invoice: "Fatura",
    ar: "Contas a receber",
    creditNote: "Nota de crédito",
  },
  post: {
    title: "Criar nota de crédito",
    titleShort: "Nota de crédito",
    description:
      "Emita um crédito total ou parcial para uma fatura contabilizada. A nota estorna os valores correspondentes a receber, a receita e o IVA.",
    form: {
      title: "Criar nota de crédito",
      description: "Emita um crédito para uma fatura existente.",
    },
    response: {
      success: "Nota de crédito criada",
      message: "Mensagem de status",
      creditNote: {
        title: "Nota de crédito",
        subtitle: "Detalhes da nota de crédito criada",
        id: "ID da nota de crédito",
        invoiceId: "ID da fatura original",
        companyId: "ID da empresa",
        currency: "Moeda",
        status: "Status",
        amount: "Valor",
        reason: "Motivo",
        createdAt: "Criação",
        updatedAt: "Atualização",
      },
    },
    errors: {
      invalidCorrection: "Digite um preço menor que reduza o total da fatura.",
      alreadyCorrected:
        "O preço deste item já foi corrigido. Abra a nota de crédito para ver a alteração.",
      creditLines:
        "Informe os itens do crédito com quantidades positivas e as alíquotas de IVA da fatura original.",
      creditLimit: "É mais do que ainda dá para creditar nesta fatura.",
      originalPosting:
        "Concilie o lançamento da fatura original antes de emitir o crédito.",
      posting:
        "Confira a moeda da empresa, o período contábil em aberto e as contas do lançamento original.",
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre para continuar.",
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
        description: "Você não tem permissão para acessar este recurso.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Fatura não encontrada",
      },
      conflict: {
        title: "Não é possível emitir o crédito",
        description:
          "Só é possível emitir notas de crédito para faturas em aberto ou pagas.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas.",
      },
    },
    success: {
      title: "Sucesso",
      description: "Nota de crédito criada e lançamento contábil efetivado.",
    },
    widget: {
      correctionHint: "Introduza o preço correto.",
      correctPrice: "Corrigir o preço na fatura",
      chooseLine: "Qual item tem o preço errado?",
      newPrice: "Preço unitário correto sem imposto",
      openAfter: "A pagar após a correção {{amount}}",
      sentNote: "Nota de crédito enviada",
      resendNote: "Enviar novamente",
      prepareSupplement: "Preparar fatura da diferença",
      openAfterSupplement:
        "Ao emitir a fatura adicional, o cliente terá {{amount}} a pagar no total.",
      supplementHint:
        "Fature os {{amount}} adicionais em separado. Os pagamentos já registados ficam na fatura original.",
      supplementLine: "{{item}} (diferença de preço de {{reference}})",
      sendNote: "Enviar nota de crédito",
      readFailed: "Não foi possível carregar a fatura selecionada.",
      retryRead: "Tentar carregar a fatura de novo",
      number: "Número da nota de crédito",
      amountLabel: "{{label}} · {{amount}}",
      available: "Crédito disponível",
      dismiss: "Fechar",
      namedSource: "Fatura original {{reference}}",
      sourceInvoice: "Fatura original",
      changeInvoice: "Trocar fatura",
      openNamedNote: "Abrir nota de crédito {{reference}}",
      openNote: "Abrir nota de crédito",
      itemsHint:
        "Mude a quantidade ou o preço para o que você credita. Você confere tudo antes de emitir.",
      remainsAfter: "Total corrigido da fatura {{amount}}",
      settleCredit: "Devolver ou guardar",
      reviewCredit: "Revisar crédito",
      backToItems: "Voltar aos itens",
      reviewStep: "Itens a creditar",
      openNamedSource: "Abrir fatura {{reference}}",
      openSource: "Abrir fatura original",
      chooseInvoice: "Escolha uma fatura emitida",
      modes: {
        amount: "Um valor",
        items: "Itens selecionados",
        full: "Fatura inteira",
      },
      amountQuestion: "Quanto foi cobrado a mais?",
      amountHint: "Com IVA incluído. O IVA é corrigido junto.",
      amountLimit:
        "Você pode creditar no máximo {{amount}}. Digite um valor menor.",
      amountLine: "Correção de preço de {{reference}}",
      partial: "Itens selecionados",
      creditTotal: "Crédito a emitir",
      unavailable: "Esta fatura não tem saldo disponível para crédito.",
      issue: "Emitir nota de crédito",
      issued: "Nota de crédito emitida",
      back: "Voltar",
      submit: "Criar nota de crédito",
    },
  },
  invoiceId: {
    label: "ID da fatura",
    description: "Fatura que vai receber o crédito",
    placeholder: "Informe o ID da fatura",
  },
  companyId: {
    label: "ID da empresa",
    description: "Empresa que emite a nota de crédito",
    placeholder: "Informe o ID da empresa",
  },
  reason: {
    label: "Motivo",
    description: "Motivo da emissão do crédito",
    placeholder: "Descreva o motivo do crédito",
  },
  lineItems: {
    label: "Itens",
    description:
      "Informe os itens se o crédito for parcial. Sem itens, o crédito será integral.",
    placeholder: "",
  },
};
