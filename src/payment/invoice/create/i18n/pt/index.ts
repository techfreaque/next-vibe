import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Faturamento",
  tags: {
    payment: "pagamento",
    invoice: "fatura",
    ar: "contas a receber",
  },
  post: {
    title: "Nova fatura",
    titleShort: "Nova fatura",
    description: "Prepare uma fatura para seu cliente.",
    form: {
      title: "Nova fatura",
      description: "Preencha os dados da fatura",
    },
    response: {
      success: "Fatura criada",
      message: "Mensagem de status",
      invoice: {
        title: "Fatura",
        subtitle: "Fatura criada",
        id: "ID da fatura",
        companyId: "ID da empresa",
        customerId: "ID do cliente",
        invoiceSequenceNumber: "Número da fatura",
        currency: "Moeda",
        status: "Status",
        dueDate: "Data de vencimento",
        notes: "Observações",
        amount: "Valor",
        createdAt: "Data de criação",
        updatedAt: "Data de atualização",
      },
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na sua conta",
      },
      validation: {
        title: "Erro de validação",
        description: "Dados da fatura inválidos",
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
        description: "Você precisa ser administrador ou contador desta empresa",
      },
      notFound: {
        title: "Não encontrado",
        description: "Empresa não encontrada",
      },
      conflict: {
        title: "Conflito",
        description: "Houve um conflito",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas",
      },
    },
    success: {
      title: "Fatura criada",
      description: "A fatura está em rascunho",
    },
    widget: {
      linePlaceholder: "O que você está cobrando?",
      sendNow: "Enviar ao cliente",
      customerMissing: "Escolha quem recebe esta fatura.",
      closeDefaults: "Pronto",
      changeDefaults: "Alterar",
      suppliedOn: "entregue em {{date}}",
      suppliedToday: "entregue hoje",
      ownDate: "Data própria",
      termsCustomerNamed: "Combinado com o cliente: {{name}}",
      termsCustomer: "Combinado com o cliente: {{days}} dias",
      termsStandard: "{{days}} dias",
      draftSaved: "Rascunho da fatura salvo",
      draftSavedNumber: "Rascunho da fatura nº {{number}} salvo",
      details: "Dados da fatura",
      draftHint: "Salve o rascunho para revisar antes de emitir a fatura.",
      items: "Itens da fatura",
      itemsDescription:
        "Os itens são opcionais. Informe a alíquota de IVA como um decimal de 0 a 1.",
      itemsHint:
        "Adicione produtos ou serviços para calcular o total da fatura.",
      item: "Descrição",
      quantity: "Quantidade",
      unitPrice: "Preço unitário",
      manualTaxRate: "Outra alíquota",
      taxRate: "IVA (%)",
      addItem: "Adicionar item",
      removeItem: "Remover item",
      itemError:
        "Informe uma descrição, uma quantidade maior que zero, um preço e uma alíquota de IVA de 0 a 100%.",
      itemsTotalError: "O total excede o limite para uma única fatura.",
      summary: "Resumo",
      net: "Valor líquido",
      tax: "IVA",
      total: "Total",
      customerSelected: "Cliente selecionado",
      clearCustomer: "Limpar seleção de cliente",
      lineTotal: "Total do item",
      companyCurrencyValue: "Moeda da empresa: {{currency}}",
      companyCurrency:
        "A fatura usa a moeda da empresa se você não escolher outra.",
      back: "Voltar",
      submit: "Salvar rascunho",
      saving: "Salvando rascunho…",
      retrySave: "Tentar salvar o rascunho de novo",
      saveFailed: "Não foi possível salvar o rascunho da fatura",
      saveFailedHint:
        "Os dados continuam no formulário. Confira-os e tente salvar o rascunho de novo.",
      viewButton: "Ver fatura",
    },
  },
  companyId: {
    label: "Empresa",
    description: "Empresa que emite esta fatura",
    placeholder: "Informe o ID da empresa",
  },
  partnerId: {
    label: "Cliente",
    description:
      "Escolha o cliente nos seus contatos. Nome, e-mail e prazo de pagamento vêm dele.",
  },
  paymentTermsId: {
    label: "Condições de pagamento",
    description:
      "Parcelas e desconto por pagamento antecipado. Deixe vazio para usar as condições do cliente.",
  },
  customerId: {
    label: "Conta de cliente (cadastro online)",
    description: "Busque um cliente pelo nome.",
    placeholder: "Informe o ID do cliente",
  },
  dueDate: {
    label: "Data de vencimento",
    description:
      "Deixe em branco para usar o prazo do cliente ou, se não houver, 30 dias.",
    placeholder: "Escolha a data de vencimento",
  },
  currency: {
    code: "{{code}}",
    label: "Moeda",
    description: "Moeda da fatura",
    placeholder: "Moeda da empresa",
  },
  notes: {
    label: "Observações",
    description: "Observações opcionais que aparecem na fatura",
    placeholder: "Ex.: prazo de pagamento de 30 dias",
  },
  supplyDate: {
    label: "Data de entrega",
    description:
      "Data da entrega dos produtos ou da prestação dos serviços. Por padrão, é a data de emissão.",
  },
  vatTreatment: {
    label: "Tratamento do IVA",
    description:
      "IVA interno, autoliquidação ou isenção. A autoliquidação e os fornecimentos para a UE exigem o número de IVA do cliente.",
    options: {
      DOMESTIC: "Venda no mercado interno com IVA",
      REVERSE_CHARGE_DOMESTIC: "Autoliquidação no mercado interno",
      EU_SERVICES_REVERSE_CHARGE:
        "Serviços para empresa da UE (autoliquidação)",
      EU_GOODS_EXEMPT: "Produtos para empresa da UE (isentos)",
      EU_TRIANGULAR: "Operação triangular na UE (intermediário)",
      EXPORT_EXEMPT: "Exportação para fora da UE (isenta)",
      EXEMPT: "Operação isenta de IVA",
    },
  },
};
