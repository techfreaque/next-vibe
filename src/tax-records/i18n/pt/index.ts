import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  back: "Voltar",
  save: "Salvar",
  fields: {
    company: "Empresa",
    year: "Ano-calendário",
    month: "Mês",
    monthHelp: "Deixe em branco para ver o ano-calendário completo.",
    page: "Página",
    id: "ID do lançamento",
    cashDate: "Data do recebimento ou pagamento",
    classification: "Classificação",
    amount: "Valor",
    amountHelp:
      "Digite um valor positivo com até quatro casas decimais. Use ponto como separador decimal.",
    currency: "Código da moeda",
    reference: "Referência do comprovante",
    referenceHelp:
      "Informe a referência de um recibo, pagamento bancário ou documento. Use uma referência diferente para cada pagamento ou parcela.",
    from: "A partir de",
    until: "Antes de",
    method: "Método de registro",
    wholeYear: "Ano inteiro",
  },
  methods: {
    actual: "Despesas efetivas",
    flatRate: "Dedução presumida",
  },
  classes: {
    taxableIncome: "Receita tributável",
    otherIncome: "Outra receita",
    deductible: "Despesa dedutível",
    nonDeductible: "Despesa não dedutível",
    paidContribution: "Contribuições pagas dedutíveis",
  },
  list: {
    title: "Registros fiscais",
    description:
      "Registre recebimentos e pagamentos. Confira os totais por mês ou ano-calendário.",
    ledger:
      "A escolha vale para os lançamentos manuais. Faturas, banco e caixa continuam usando o livro contábil atual.",
    total: "Lançamentos encontrados",
    legalSources: "Texto oficial da lei",
    sourceLink: "Lei eslovaca do imposto de renda, versão {{version}}",
    transactions: "Recebimentos e pagamentos",
    recordCount: "Lançamentos encontrados: {{count}}",
    chooseCompany: "Escolha a empresa cujos registros você quer consultar.",
    empty: "Ainda não há lançamentos neste período",
    emptyHint:
      "Registre cada recebimento e pagamento com a data e a referência do comprovante.",
    noMethod: "Escolha um método de registro para este ano.",
    summary: "Totais por moeda",
    income: "Total de receitas recebidas",
    taxableIncome: "Receitas tributáveis recebidas",
    flatRateConditional:
      "O perfil da Eslováquia cobre a dedução presumida de 2026 para pessoas físicas que atendem aos requisitos.",
    flatRateUnverified:
      "As regras da dedução presumida ainda não foram verificadas para o país desta empresa e o ano escolhido. Você pode registrar despesas efetivas manualmente.",
    estimate: "Estimativa anual da dedução presumida",
    estimateScope:
      "A estimativa considera os pagamentos registrados aqui e a sua confirmação dos requisitos. Use os registros completos para preparar a declaração.",
    estimateBlocked:
      "Estimativa indisponível. Confira o perfil do país e se algum recebimento ou contribuição elegível precisa de conversão verificada para euros.",
    annualOnly: "Limpe o mês para ver a estimativa anual da dedução presumida.",
    allowance: "Parcela presumida",
    deduction: "Dedução total estimada",
  },
  method: {
    title: "Escolher o método de registro",
    description:
      "Escolha o método uma vez por ano-calendário. Registre aqui os recebimentos e pagamentos.",
    confirmEligibility:
      "Confirmo que cumpro os requisitos para todo o ano escolhido",
    eligibilityDetails:
      "Confirme que é pessoa física com rendimentos do § 6, inciso 1 ou 2, no ano-calendário fiscal normal, que foi contribuinte de IVA durante, no máximo, parte do ano e que vai aplicar a dedução presumida a esses rendimentos.",
    eligibilityReference: "Referência do comprovante dos requisitos",
    saved: "Método de registro salvo",
  },
  entry: {
    title: "Adicionar recebimento ou pagamento",
    description:
      "Informe o dia em que recebeu ou pagou e a referência do comprovante.",
    eligibleIncomeHelp:
      "Inclua apenas rendimentos tributáveis do § 6, inciso 1 ou 2.",
    contributionHelp:
      "Use esta categoria para contribuições sociais ou de saúde obrigatórias, pagas e comprovadas, vinculadas a rendimentos elegíveis e que ainda não foram deduzidas em outro período.",
    saved: "Lançamento salvo",
  },
  errors: {
    invalid: "Confira a data, o valor e a referência do comprovante.",
    forbidden:
      "Você precisa ser membro ativo da empresa e ter permissão para esta ação.",
    methodRequired:
      "Um administrador da empresa precisa escolher o método para o ano deste pagamento.",
    methodConflict:
      "Já existe outra escolha ou outra referência de comprovante para este ano.",
    server: "Não foi possível processar os registros fiscais.",
    unsaved: "Salve ou descarte as alterações antes de sair.",
    profile:
      "A dedução presumida está indisponível para o país desta empresa e o ano escolhido.",
    eligibility:
      "Confirme os requisitos da dedução presumida e informe um comprovante.",
    classification:
      "Esta classificação está indisponível para o método selecionado.",
    centPrecision:
      "Use até duas casas decimais para rendimentos e contribuições elegíveis em EUR.",
  },
};
