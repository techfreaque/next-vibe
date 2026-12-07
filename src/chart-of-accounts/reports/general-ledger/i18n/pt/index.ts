import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Razão geral",
  titleShort: "Razão geral",
  description:
    "Cada conta com saldo inicial, cada lançamento com o documento de origem e o saldo final.",
  tag: "Razão geral",
  company: {
    label: "Empresa",
    description: "A empresa cuja contabilidade você quer consultar.",
    placeholder: "Escolha uma empresa",
  },
  currency: {
    label: "Moeda",
    description:
      "Deixe vazio para a moeda da empresa. Com um código, só aparecem lançamentos nessa moeda.",
  },
  dateFrom: {
    label: "De",
    description: "Primeiro dia do período.",
  },
  dateTo: {
    label: "Até",
    description: "Último dia do período.",
  },
  accountCodeFrom: {
    label: "Da conta",
    description: "Menor número de conta incluído.",
  },
  accountCodeTo: {
    label: "Até a conta",
    description: "Maior número de conta incluído.",
  },
  accountType: {
    label: "Tipo de conta",
    description:
      "Mostre só ativo, passivo, patrimônio líquido, receitas ou despesas.",
  },
  accountTypes: {
    ASSET: "Ativo",
    LIABILITY: "Passivo",
    EQUITY: "Patrimônio líquido",
    REVENUE: "Receitas",
    EXPENSE: "Despesas",
  },
  page: {
    label: "Página",
  },
  pageSize: {
    label: "Contas por página",
    description: "Quantas contas cada página mostra, com todos os lançamentos.",
  },
  columns: {
    code: "Nº da conta",
    account: "Conta",
    opening: "Saldo inicial",
    debit: "Débito",
    credit: "Crédito",
    closing: "Saldo final",
    date: "Data",
    entry: "Lançamento",
    source: "Documento",
    partner: "Parceiro",
    description: "Histórico",
    balance: "Saldo",
  },
  totals: {
    accounts: "Contas",
    debits: "Total a débito",
    credits: "Total a crédito",
    balanced: "Débito igual a crédito",
  },
  widget: {
    back: "Voltar",
    selectCompany: "Escolha uma empresa para abrir o razão geral.",
    loading: "Carregando o razão geral",
    empty: "Nenhum lançamento e nenhum saldo neste período.",
    noLines: "Sem lançamentos no período",
    openingRow: "Saldo inicial",
    closingRow: "Saldo final",
    periodTotal: "Movimento do período",
    balanced: "Débitos e créditos do período fecham.",
    unbalanced: "Débitos e créditos diferem em {{amount}}.",
    pageInfo: "Contas {{from}} a {{to}} de {{total}}",
    previous: "Contas anteriores",
    next: "Próximas contas",
    openEntry: "Abrir lançamento {{entry}}",
    openSource: "Abrir documento",
    downloadCsv: "Baixar CSV",
    copyCsv: "Copiar CSV",
    copiedCsv: "CSV copiado",
    copyFailed: "Não foi possível copiar",
    mixedCurrency:
      "Há lançamentos em várias moedas sem valor na moeda da empresa. Escolha uma moeda.",
  },
  success: {
    title: "Razão geral pronto",
    description: "Lançamentos e saldos do período foram carregados.",
  },
  errors: {
    validation: {
      title: "Confira os filtros",
      description: "Escolha uma empresa e um período válido.",
    },
    unauthorized: {
      title: "Entre na sua conta",
      description: "Entre para consultar o razão geral.",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Você não tem acesso à contabilidade desta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Empresa ou conta não encontrada.",
    },
    server: {
      title: "Não foi possível carregar o razão",
      description: "Carregue o relatório de novo.",
    },
    network: {
      title: "Sem conexão",
      description: "Verifique a conexão e tente de novo.",
    },
    conflict: {
      title: "Várias moedas",
      description:
        "Alguns lançamentos não têm valor na moeda da empresa. Escolha uma moeda.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Tente de novo ou fale com o suporte.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte as alterações antes de sair.",
    },
  },
};
