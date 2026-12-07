import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Declaração de imposto sobre o rendimento",
  description:
    "Prepare uma folha de trabalho com os lançamentos ou o registo de caixa e documente os dados em falta.",
  worksheet: "Folha de trabalho fiscal",
  xmlWithheld: "Esta folha não tem um ficheiro XML para entrega.",
  instructions: "Instruções oficiais",
  download: "Descarregar folha",
  copy: "Copiar folha",
  copied: "Folha copiada",
  copyError: "Não foi possível copiar a folha",
  trace: "Montantes e fontes",
  remaining: "O que rever antes da entrega",
  template: "Inserir modelo de comprovativos",
  personalHelp:
    "Só o titular ativo da empresa pode preparar uma folha pessoal. Use referências de documentos sem identificadores pessoais.",
  prepare: "Preparar folha",
  fields: {
    company: "Empresa",
    year: "Ano fiscal civil",
    taxpayer: "Contribuinte",
    kind: "Tipo de declaração",
    evidence: "Comprovativos",
    evidenceHelp:
      "Dados JSON opcionais. Use uma referência única de documento e rubrica por montante. Uma lista vazia com referência de revisão confirma zero. Para despesas fixas, use flat, o estado de IVA none ou partYear e as referências de elegibilidade e contribuições pagas.",
  },
  kind: {
    original: "Declaração original",
    corrective: "Declaração corretiva antes do prazo",
    supplementary: "Declaração complementar após o prazo",
  },
  taxpayer: {
    corporation: "Pessoa coletiva",
    self: "Os meus rendimentos de trabalho independente",
  },
  errors: {
    forbidden: "Não tem acesso a esta empresa ou a este contribuinte.",
    invalid: "Verifique o âmbito, os anos e as referências duplicadas.",
    evidence:
      "Verifique o formato, os montantes e as referências obrigatórias.",
    server: "Não foi possível preparar a folha fiscal.",
  },
  sources: {
    ledger: "Lançamentos contabilizados",
    register: "Registo fiscal de caixa",
    document: "Referência de documento",
    calculation: "Cálculo",
    law: "Regra fiscal",
  },
  lines: {
    postedRevenue: "Rendimentos contabilizados",
    postedExpenses: "Gastos contabilizados",
    postedResult: "Resultado contabilizado",
    profitBeforeTax: "Resultado contabilístico antes de imposto",
    adjustment: "Ajustamento fiscal",
    taxBase: "Matéria coletável antes dos prejuízos",
    currentLoss: "Prejuízo fiscal do ano",
    priorLoss: "Prejuízo fiscal anterior dedutível",
    afterLoss: "Matéria coletável após prejuízos",
    taxableRevenue: "Rendimentos tributáveis para determinar a taxa",
    corporateRate: "Taxa do imposto sobre sociedades",
    computedTax: "Imposto antes de benefícios e créditos",
    minimumTax: "Imposto mínimo aplicável",
    taxAdvances: "Pagamentos por conta comprovados",
    settlementBeforeOtherCredits:
      "Saldo antes de outros créditos e impostos especiais",
    cashIncome: "Recebimentos tributáveis no registo de caixa",
    cashExpenses: "Despesas dedutíveis registadas",
    unclassifiedIncome: "Outros recebimentos por classificar",
    flatExpense: "Despesas fixas",
    paidInsurance: "Contribuições obrigatórias pagas",
    businessBase: "Matéria coletável da atividade antes das deduções pessoais",
    businessLoss: "Prejuízo fiscal da atividade",
    businessRate: "Taxas sobre rendimentos de trabalho independente",
    businessBracketCeiling:
      "Limite da matéria coletável para o escalão de 19% da atividade",
  },
  blockers: {
    ledgerPeriods:
      "Confirme a data de cada lançamento face ao período contabilístico e à empresa atribuídos.",
    ledgerBalance:
      "Reconcilie os débitos e os créditos de cada lançamento contabilizado em moeda funcional.",
    ledgerTaxAccounts:
      "Reveja as contas de imposto sobre o rendimento e as transferências de lucros ou prejuízos para os sócios.",
    corporatePeriod:
      "Comprove as datas exatas do período fiscal. O cálculo abrange 1 de janeiro a 31 de dezembro.",
    cashVatConflict:
      "Reconcilie a situação de IVA declarada com os regimes registados pela empresa ao longo do ano.",
    unsupportedCountry:
      "O perfil do país fornece os dados de origem. Consulte o formulário e as taxas locais.",
    unsupportedYear:
      "Use o formulário e as regras do ano escolhido. O cálculo eslovaco cobre 2025.",
    nonCalendar:
      "Peça a um contabilista para rever a declaração do exercício não coincidente com o ano civil.",
    corporateScope:
      "Comprove que é uma sociedade residente na Eslováquia, em regime comum e com contabilidade de partidas dobradas.",
    openBooks:
      "Regularize os lançamentos provisórios e encerre todos os períodos contabilísticos do ano.",
    ledgerReview:
      "Indique a revisão final do razão e confirme as contas de imposto.",
    mixedCurrency:
      "Reconcilie as moedas e confirme os montantes na moeda funcional.",
    noLedger:
      "Contabilize e reconcilie rendimentos e gastos do ano selecionado.",
    reconciliation:
      "Documente os ajustamentos e reveja regimes especiais, benefícios, rubricas estrangeiras e deduções.",
    revenueReview:
      "Reconcilie os rendimentos tributáveis da linha 560 separadamente dos rendimentos contabilísticos.",
    lossReview:
      "Indique as declarações entregues e confirme os prejuízos disponíveis ou um valor zero.",
    lossEligibility:
      "Reveja com um contabilista os prejuízos caducados, especiais ou de um período parcial.",
    minimumTaxReview:
      "Comprove se o mínimo se aplica na totalidade, pela metade ou se há isenção.",
    advancesReview:
      "Reconcilie os pagamentos por conta com os comprovativos e confirme reembolsos ou saldo zero.",
    corporateFiling:
      "Peça a um contabilista para verificar a identidade, todas as secções e os anexos no portal oficial.",
    cashReview:
      "Comprove o contribuinte, a totalidade dos rendimentos da atividade e o método de despesas.",
    noCashMethod:
      "Verifique o método anual e os movimentos de caixa desta empresa.",
    cashMethodMismatch:
      "Reconcilie o método de registo e o país antes do cálculo.",
    cashInsuranceOverlap:
      "Use uma única fonte para as contribuições pagas, o registo ou os comprovativos separados.",
    personalEmployment:
      "Reúna os comprovativos de rendimentos do trabalho dependente e retenções do § 5.",
    personalRentalRoyalties:
      "Reveja rendas e direitos de autor do § 6, n.os 3 e 4.",
    personalCapital: "Reveja os rendimentos de capitais do § 7.",
    personalOther:
      "Reveja os restantes rendimentos pessoais tributáveis do § 8.",
    personalForeignSpecial:
      "Reveja rendimentos estrangeiros, dividendos e bases de tributação especiais.",
    personalAllowances:
      "Reveja abatimentos, créditos, deduções, benefícios e créditos de imposto estrangeiro.",
    personalFiling:
      "Preencha a identificação, todas as secções pessoais e os anexos no portal oficial.",
    previousReturn:
      "Indique a última declaração do mesmo contribuinte para o mesmo ano.",
    correctiveFiling:
      "Confirme o prazo e compare a corretiva com a última declaração entregue.",
    supplementaryFiling:
      "Registe a data da descoberta e reconcilie as alterações com a última liquidação.",
  },
};
