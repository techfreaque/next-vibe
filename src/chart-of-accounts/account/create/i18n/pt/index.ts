import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    accountType: {
      ASSET: "Ativo",
      LIABILITY: "Passivo",
      EQUITY: "Patrimônio líquido",
      REVENUE: "Receita",
      EXPENSE: "Despesa",
    },
    accountSubtype: {
      CURRENT_ASSET: "Ativo circulante",
      FIXED_ASSET: "Ativo imobilizado",
      BANK: "Banco",
      CASH: "Caixa",
      ACCOUNTS_RECEIVABLE: "Contas a receber",
      INVENTORY: "Estoque",
      PREPAID: "Despesas antecipadas",
      ACCOUNTS_PAYABLE: "Contas a pagar",
      VAT_PAYABLE: "IVA a recolher",
      VAT_RECEIVABLE: "IVA a recuperar",
      ACCRUED_LIABILITY: "Obrigações provisionadas",
      SHORT_TERM_DEBT: "Dívida de curto prazo",
      LONG_TERM_DEBT: "Dívida de longo prazo",
      SHARE_CAPITAL: "Capital social",
      RETAINED_EARNINGS: "Lucros acumulados",
      REVENUE_SALES: "Receita de vendas",
      REVENUE_SERVICE: "Receita de serviços",
      COGS: "Custo das mercadorias vendidas",
      PAYROLL: "Folha de pagamento",
      RENT: "Aluguel",
      UTILITIES: "Água, luz e outros serviços",
      OPEX: "Despesas operacionais",
      FINANCIAL_INCOME: "Receita financeira",
      FINANCIAL_EXPENSE: "Despesa financeira",
      TAX_EXPENSE: "Despesa tributária",
      GOODS_RECEIVED_NOT_INVOICED: "Mercadoria recebida não faturada",
      CUSTOMER_ADVANCE: "Adiantamentos de clientes",
      SUPPLIER_ADVANCE: "Adiantamentos a fornecedores",
      EMPLOYEE_PAYABLE: "Reembolsos a pagar a funcionários",
      OTHER: "Outros",
    },
  },
  post: {
    title: "Criar conta",
    titleShort: "Nova conta",
    description:
      "Adicione uma conta personalizada ao plano de contas da empresa",
    companyId: {
      label: "Empresa",
      description: "Empresa cujo plano de contas receberá esta conta",
      placeholder: "Escolha uma empresa",
    },
    code: {
      label: "Código da conta",
      description: "Código numérico único da conta",
      placeholder: "Ex.: 1150",
    },
    name: {
      label: "Nome da conta",
      description: "Nome descritivo da conta",
      placeholder: "Ex.: Fundo fixo de caixa",
    },
    type: {
      label: "Tipo da conta",
      description: "Classificação principal da conta",
      placeholder: "Selecione o tipo",
    },
    subtype: {
      label: "Subtipo da conta",
      description: "Classificação detalhada dentro do tipo",
      placeholder: "Selecione o subtipo",
    },
    parentId: {
      label: "Conta superior",
      description: "Agrupa esta conta abaixo de outra nos relatórios",
      placeholder: "Nenhuma (nível principal)",
    },
    response: {
      id: "Conta",
      code: "Código",
      name: "Nome",
    },
    errors: {
      unauthorized: {
        title: "Login necessário",
        description: "Entre na sua conta para continuar",
      },
      validation: {
        title: "Erro de validação",
        description: "Confira todos os campos obrigatórios",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem a permissão necessária",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível criar a conta",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      conflict: {
        title: "Código já em uso",
        description: "Já existe uma conta com este código",
      },
      network: {
        title: "Erro de conexão",
        description: "Não foi possível se conectar ao servidor",
      },
      notFound: {
        title: "Não encontrado",
        description: "Empresa não encontrada",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações que ainda não foram salvas",
      },
    },
    success: {
      title: "Conta criada",
      description: "A conta foi adicionada ao plano de contas",
    },
    widget: {
      viewButton: "Abrir conta",
      addAnotherButton: "Adicionar outra conta",
      back: "Voltar",
      save: "Criar conta",
      sectionAccount: "Conta",
      sectionClassification: "Classificação",
    },
  },
  title: "Criar conta",
  description: "Adicione uma conta personalizada",
  category: "Plano de contas",
  tag: "Conta",
};
