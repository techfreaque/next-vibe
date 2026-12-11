import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Inventário",
  tags: {
    inventory: "inventário",
    digital: "estoque digital",
  },
  get: {
    title: "Estoque digital",
    titleShort: "Estoque digital",
    description:
      "O crédito pré-pago em cada provedor de IA, tratado como estoque: saldo, valor, ponto de reposição e as recargas e o consumo de cada mês. E também os planos e pacotes que você vende, com unidades vendidas.",
    success: "Estoque digital carregado",
    back: "Voltar",
    pickCompany: "Escolha uma empresa para ver o estoque digital dela.",
    walletsSection: "Crédito nos provedores",
    walletsHint:
      "Os saldos vêm das leituras de hora em hora de cada provedor. Ponto de reposição = limite do alerta de saldo baixo.",
    walletsEmpty:
      "Esta empresa não tem contas em provedores. Elas aparecem quando você vincula um provedor em Finanças.",
    movementsSection: "Movimentações por mês",
    movementsHint:
      "Os meses medidos somam as leituras de hora em hora e fecham no saldo contado. Os meses estimados tiram as recargas das faturas e das linhas do banco. A primeira leitura funciona como inventário: o uso que nosso registro não pegou é distribuído entre esses meses conforme as recargas.",
    allProviders: "Todos os provedores",
    productsSection: "Produtos digitais",
    productsHint:
      "Os itens digitais do catálogo. Planos e pacotes de créditos vêm da tabela de preços. Unidades vendidas contam as linhas de faturas pagas no ano.",
    productsEmpty: "Nenhum produto digital no catálogo desta empresa.",
    tieHint:
      "O crédito nos provedores vale {{value}}. A conta de despesas antecipadas mostra {{ledger}}: {{gap}} de crédito ainda está lançado como despesa.",
    tieOk: "A conta de despesas antecipadas bate com o crédito nos provedores.",
    autoTopUp: "Recarga automática",
    retired: "Descontinuado",
    noValue: "Créditos do plano, sem valor em dinheiro",
    creditsUnit: "créditos",
  },
  fields: {
    companyId: "Empresa",
    year: "Ano",
    currency: "Moeda",
    walletValue: "Crédito total",
    prepaidLedgerBalance: "Antecipado na contabilidade",
    unbookedPrepaid: "Ainda não lançado",
    lowCount: "Baixos ou vazios",
    wallets: "Contas",
    movements: "Movimentações",
    products: "Produtos",
    provider: "Provedor",
    balance: "Saldo",
    value: "Valor",
    reorderPoint: "Ponto de reposição",
    status: "Status",
    lastReading: "Última leitura",
    receipts: "Recargas",
    issues: "Consumo",
    month: "Mês",
    opening: "Abertura",
    adjustments: "Ajuste de inventário",
    closing: "Fechamento",
    closingValue: "Valor no fechamento",
    basis: "Origem",
    product: "Produto",
    sku: "SKU",
    interval: "Cobrança",
    prices: "Preços",
    unitsSold: "Unidades vendidas",
    revenue: "Faturado",
    lastSold: "Última venda",
  },
  status: {
    ok: "Disponível",
    low: "Baixo",
    out: "Vazio",
    unknown: "Sem leitura",
  },
  basis: {
    measured: "Medido",
    estimated: "Estimado",
  },
  interval: {
    MONTHLY: "Mensal",
    YEARLY: "Anual",
    oneTime: "Avulso",
  },
  errors: {
    validation: {
      title: "Dados inválidos",
      description: "Confira a empresa e o ano.",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Entre para ver o estoque digital.",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Você não pode ver o estoque desta empresa.",
    },
    notFound: {
      title: "Não encontrada",
      description: "A empresa não existe ou está inativa.",
    },
    conflict: {
      title: "Conflito",
      description: "Os dados mudaram, carregue de novo.",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível calcular o estoque digital.",
    },
    network: {
      title: "Erro de rede",
      description: "A requisição não chegou ao servidor.",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Algo inesperado deu errado.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte antes.",
    },
  },
};
