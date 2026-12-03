import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Faturamento",
  tags: {
    payment: "pagamento",
    invoice: "fatura",
    transactions: "transações",
  },
  defaultItem: "Item da fatura",
  success: {
    created: "Fatura criada",
  },
  post: {
    title: "Criar fatura no Stripe",
    titleShort: "Fatura do Stripe",
    description: "Crie uma fatura no Stripe para um cliente",
    form: {
      title: "Detalhes da fatura",
      description: "Informe o valor, a moeda e a data de vencimento",
    },
    response: {
      success: "Fatura criada",
      message: "Mensagem de status",
      invoice: {
        title: "Detalhes da fatura",
        description: "Dados da fatura gerada",
        id: "ID da fatura",
        userId: "ID do usuário",
        stripeInvoiceId: "ID da fatura no Stripe",
        invoiceNumber: "Número da fatura",
        amount: "Valor",
        currency: "Moeda",
        status: "Status",
        invoiceUrl: "URL da fatura",
        invoicePdf: "PDF da fatura",
        dueDate: "Vencimento",
        paidAt: "Data de pagamento",
        createdAt: "Data de criação",
        updatedAt: "Última atualização",
      },
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "É preciso entrar na conta",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      server: {
        detail: "Não foi possível criar a fatura: {{error}}",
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
        noStripeCustomer: "Sua conta não tem cadastro de cliente no Stripe",
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Houve um conflito de dados",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações pendentes",
      },
    },
    success: {
      title: "Sucesso",
      description: "Operação concluída",
    },
    widget: {
      back: "Voltar",
    },
  },
  customerId: {
    label: "Cliente",
    description: "Escolha a conta vinculada ao cliente no Stripe.",
    placeholder: "Buscar cliente",
  },
  amount: {
    label: "Valor",
    description: "Valor da fatura",
    placeholder: "Informe o valor",
  },
  currency: {
    label: "Moeda",
    description: "Código da moeda",
    placeholder: "Selecione a moeda",
    usd: "Dólar americano (USD)",
    eur: "Euro (EUR)",
    pln: "Zlóti polonês (PLN)",
    gbp: "Libra esterlina (GBP)",
  },
  description: {
    label: "Descrição",
    description: "Descrição da fatura",
    placeholder: "Informe a descrição",
  },
  dueDate: {
    label: "Vencimento",
    description: "Data de vencimento do pagamento",
    placeholder: "Selecione a data de vencimento",
  },
  metadata: {
    label: "Metadados",
    description: "Metadados adicionais",
    placeholder: "Insira os metadados em JSON",
  },
};
