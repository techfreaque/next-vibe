import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Contas a pagar a fornecedores",
  titleShort: "Contas a pagar por vencimento",
  description: "Veja quanto você deve aos fornecedores por faixa de atraso.",
  tag: "Contas a pagar por vencimento",
  company: {
    label: "Empresa",
    description: "Escolha a empresa cujas contas a pagar você quer conferir.",
    choose: "Escolha uma empresa",
    empty:
      "Selecione uma empresa para ver os valores a pagar aos fornecedores.",
  },
  currency: {
    label: "Moeda",
    description: "Mostra as contas em uma só moeda, sem converter valores.",
    default: "Moeda da empresa",
    codes: {
      EUR: "EUR",
      USD: "USD",
      PLN: "PLN",
      GBP: "GBP",
    },
  },
  asOf: {
    label: "Saldos em",
    description:
      "Deixe vazio para o que você deve hoje. Com uma data, você vê o que era devido no fim daquele dia, com o vencimento contado a partir dele.",
  },
  agingDate: {
    label: "Data de referência",
    description:
      "Data usada para calcular quantos dias de atraso cada conta tem.",
  },
  columns: {
    supplier: "Fornecedor",
    vat: "Número de IVA",
    current: "A vencer",
    days1to30: "1 a 30 dias",
    days31to60: "31 a 60 dias",
    days61to90: "61 a 90 dias",
    over90: "91 dias ou mais",
    undated: "Sem vencimento",
    total: "Total",
    billNumber: "Número da fatura",
    billDate: "Data da fatura",
    dueDate: "Vencimento",
    billAmount: "Valor em centavos",
  },
  approved: {
    title: "Aprovadas e não pagas",
    empty: "Nenhuma conta aprovada a pagar",
    emptyDescription: "As contas aprovadas com saldo em aberto aparecem aqui.",
  },
  received: {
    title: "Aguardando aprovação",
    empty: "Nenhuma conta aguardando aprovação",
    emptyDescription: "As contas recebidas ficam aqui até a aprovação.",
  },
  disputed: {
    title: "Em contestação",
    empty: "Nenhuma conta em contestação",
    emptyDescription:
      "As contas em contestação ficam fora dos totais de aprovadas e pendentes.",
  },
  widget: {
    nextDue: "Próximo pagamento a fornecedores",
    nextDueTotal: "Valor em aberto para essa data: {{amount}}",
    showBills: "Ver contas",
    asOf: "Posição em {{date}}",
    back: "Voltar",
    loading: "Carregando contas a pagar",
    details: "Contas de {{supplier}}",
    unknownSupplier: "Fornecedor desconhecido",
    datedBill: "Fatura de {{date}}",
    due: "Vence em {{date}}",
  },
  success: {
    title: "Contas a pagar carregadas",
    description:
      "As contas a pagar da empresa selecionada estão prontas para consulta.",
  },
  errors: {
    validation: {
      title: "Confira os filtros do relatório",
      description: "Escolha uma data e uma moeda válidas para o relatório.",
    },
    unauthorized: {
      title: "Entre na sua conta",
      description: "Entre para consultar as contas a pagar a fornecedores.",
    },
    forbidden: {
      title: "Empresa indisponível",
      description: "Você não tem acesso às contas a pagar desta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Não foi possível encontrar o recurso solicitado.",
    },
    server: {
      title: "Não foi possível carregar as contas a pagar",
      description: "Tente carregar o relatório de novo.",
    },
    network: {
      title: "Conexão indisponível",
      description: "Verifique a conexão e tente de novo.",
    },
    conflict: {
      title: "Conflito no relatório",
      description: "Atualize a página e gere o relatório de novo.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Tente de novo ou fale com o suporte.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Mantenha ou descarte suas alterações antes de sair.",
    },
  },
};
