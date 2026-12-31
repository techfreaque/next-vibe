import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    forecastDays: "Caixa dia a dia",
    reserveStatus: "Situação da reserva de caixa",
  },
  enums: {
    state: {
      ok: "A reserva se mantém",
      tight: "A reserva estoura no período",
      short: "Abaixo da reserva hoje",
    },
  },
  tags: {
    cash: "caixa",
    reserve: "reserva de caixa",
  },
  reserve: {
    title: "Reserva mínima de caixa",
    titleShort: "Reserva de caixa",
    description:
      "Quanto dinheiro precisa ficar no banco e se as contas que você vai pagar deixam o suficiente. Calculado com seus saldos bancários, o custo fixo médio e a programação de pagamentos.",
    success: "Reserva de caixa calculada",
    show: "Calcular",
    editPolicy: "Alterar a regra",
    openPlan: "Abrir programação de pagamentos",
    ok: "Até {{date}} você pode gastar {{free}} sem mexer na reserva.",
    tight:
      "Em {{date}} o saldo fica abaixo da reserva. Ponto mais baixo: {{lowest}}. Adie ou segure contas na programação de pagamentos.",
    short:
      "O banco tem {{cash}} e a reserva exige {{required}}. Segure contas ou faça entrar dinheiro.",
    defaultPolicyTitle: "Regra padrão",
    defaultPolicy:
      "Um mês de custos fixos, 10 % de margem sobre as contas previstas, recebíveis fora da conta. Ajuste a regra ao seu negócio.",
    costBasis:
      "{{amount}} por mês (últimos {{months}} meses), reserva de {{reserveMonths}} meses",
    withBuffer: "{{amount}}, com margem {{buffered}}",
    counted: "{{amount}} a receber, {{counted}} considerados",
    excluded:
      "Contas em {{currencies}} ficam fora deste cálculo. Só conta a moeda da empresa.",
    belowReserve: "abaixo da reserva",
  },
  policy: {
    title: "Regra da reserva de caixa",
    titleShort: "Regra",
    description:
      "Quanto caixa a empresa guarda como colchão de segurança. Vale o maior valor entre o piso e os meses de custos fixos.",
    success: "Regra salva",
    submit: "Salvar regra",
    saved:
      "{{months}} meses de custos fixos, no mínimo {{minimum}}, olhando {{days}} dias à frente.",
    reserveSection: "Reserva",
    horizonSection: "Projeção",
  },
  fields: {
    companyId: "Empresa",
    currency: "Moeda",
    horizonEnd: "Projeção até",
    policy: "Regra",
    state: "Situação",
    cash: "Banco e caixa hoje",
    cashAccounts: "Contas de banco e caixa",
    monthlyCosts: "Custos fixos",
    costMonths: "Custos fixos por mês",
    requiredReserve: "Reserva necessária",
    plannedPayments: "Pagamentos de contas previstos",
    plannedPaymentsBuffered: "Pagamentos previstos com margem",
    heldBills: "Contas seguradas (não consideradas)",
    receivablesDue: "Faturas de clientes a vencer",
    receivablesCounted: "Recebimentos de clientes considerados",
    projectedCash: "Caixa no fim",
    lowestBalance: "Saldo mais baixo",
    lowestDate: "Mais baixo em",
    headroom: "Folga",
    freeCash: "Livre para gastar",
    breachDate: "Abaixo da reserva em",
    days: "Dia a dia",
    excludedCurrencies: "Outras moedas",
    date: "Data",
    outflow: "Saídas",
    inflow: "Entradas",
    balance: "Saldo",
    account: "Conta",
    reserveMonths: "Meses de custos fixos",
    reserveMonthsHint:
      "Por quantos meses a empresa pagaria os custos fixos sem nenhuma receita. O comum é de 1 a 3.",
    minimumAmount: "Valor mínimo",
    minimumAmountHint: "Nunca abaixo disso, sejam quais forem os custos fixos.",
    horizonDays: "Dias à frente",
    horizonDaysHint:
      "Até onde a programação de pagamentos e as faturas de clientes entram na conta.",
    outflowBufferPercent: "Margem sobre contas (%)",
    outflowBufferPercentHint:
      "Acréscimo sobre os pagamentos previstos para custos que ainda não foram faturados.",
    receivablesPercent: "Recebimentos de clientes considerados (%)",
    receivablesPercentHint:
      "Parte das faturas de clientes a vencer com que você conta. 0 significa nenhuma.",
    averageMonths: "Meses para a média",
    averageMonthsHint: "Meses completos usados na média dos custos fixos.",
  },
  errors: {
    validation: {
      title: "Confira os dados",
      description: "Alguns campos estão faltando ou são inválidos.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível falar com o servidor. Tente de novo.",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Entre na sua conta para continuar.",
    },
    forbidden: {
      title: "Sem acesso",
      description:
        "Para alterar a regra, você precisa de permissão de contador, administrador ou proprietário nesta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Esta empresa não existe.",
    },
    server: {
      title: "Algo deu errado",
      description: "O cálculo falhou. Tente de novo.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Aconteceu algo inesperado. Tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações que ainda não foram salvas.",
    },
    conflict: {
      title: "Não é possível agora",
      description: "Os dados mudaram. Recarregue e tente de novo.",
    },
  },
};
