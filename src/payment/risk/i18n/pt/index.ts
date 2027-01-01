import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Risco do pagamento",
  whopScore: "Pontuação de risco da Whop: {{score}}",
  threeDsUnverified: "3D Secure sem confirmação",
  countryMismatch: "País de cobrança diferente",
  crossContinent:
    "O endereço de cobrança e o comprador estão em continentes diferentes",
  avsFailed: "A processadora não conseguiu verificar o CEP de cobrança",
  avsStreetFailed:
    "A rua não coincide com o endereço de cobrança (muitas vezes só a grafia)",
  addressMismatch: "Inconsistência no endereço de cobrança nos EUA",
  rapidLadder: "Compras em sequência logo após o cadastro",
  lowUsage: "Pouco uso antes de subir de plano ({{credits}} créditos)",
  assessmentScore: "Risco do pagamento {{score}}/100",
  attemptActivity: {
    attemptWindow: "Bloqueios e recusas nos {{minutes}} min anteriores",
    identityWindow: "Cartões e contas em {{days}} dias",
    processorBlockedAttempts: "Bloqueios do processador de pagamentos",
    hardFraudDeclines: "Recusas definitivas por suspeita de fraude",
    softDeclines: "Recusas temporárias",
    cardProblemDeclines: "Recusas por problemas no cartão",
    otherDeclines: "Outras recusas",
    recentCardCount: "Cartões distintos",
    recentWhopAccountCount: "Perfis da Whop vinculados",
    differentCardholderNames:
      "Nomes de titulares diferentes em cartões distintos",
    yes: "Sim",
    no: "Não",
  },
  level: {
    low: "Risco baixo",
    highUnclear: "Risco alto, caso incerto",
    clear: "Risco claro",
  },
  action: {
    none: "Nenhuma medida",
    identityReview: "Verificação de identidade obrigatória",
    refundReview: "Reembolso em análise",
    refunded: "Reembolso preventivo concluído",
    refundFailed: "Falha no reembolso preventivo",
  },
  signal: {
    scriptSignup: "O cadastro apresenta sinais de automação",
    scriptCardAbuse:
      "Cadastro automatizado em uma rede de hospedagem com vários cartões e risco elevado na Whop",
    cardholderNameMismatch:
      "O nome do titular do cartão precisa ser verificado",
    sameAmountAfterInsufficientFunds:
      "O mesmo valor foi pago após uma recusa por saldo insuficiente: reduz o risco",
    lowerAfterInsufficientFunds:
      "Valor menor após uma recusa por saldo insuficiente: aumenta o risco",
    rapidCards: "Vários cartões diferentes usados em pouco tempo",
    purchaseCluster:
      "Vários titulares de cartão em tentativas seguidas de pagar assinaturas de alto valor",
    processor: "Risco segundo a processadora",
    threeDs: "3D Secure sem confirmação",
    paymentCountry: "País do pagamento diferente",
    disposableEmail: "E-mail descartável",
    newEmailDomain: "Domínio de e-mail recente no serviço",
    emailCountry: "E-mail e cartão indicam países diferentes",
    address: "Problema na verificação do endereço de cobrança",
    addressStreet: "A rua de cobrança não coincide",
    billingName: "Nome de cobrança incomum",
    ladder: "Compras em sequência logo após o cadastro",
    lowUsage: "Poucos créditos usados antes da compra",
    fastPayment: "Pagamento logo após o cadastro",
    earlyUpsell:
      "Upgrade ou pacote no primeiro dia, verificação do cartão falhou",
    repeatedPayments: "Vários pagamentos em pouco tempo",
    sameCardRecovered:
      "Pagamento com o mesmo cartão após uma recusa temporária",
    paymentIdentities: "Vários cartões ou contas na processadora",
    cardNameChurn: "Mesmo cartão usado com nomes diferentes",
    cardTesting: "Teste de cartões: tentativas falhas com vários nomes",
    sharedCardRing:
      "Um cartão com vários nomes digitados ou países de cobrança em contas vinculadas",
    changingBuyer:
      "Uma conta informou em minutos vários endereços com nomes ou países diferentes",
    stolenCardRun:
      "Vários cartões em poucos minutos após uma recusa por fraude, de outro país e sem 3D Secure",
    whopProfileNames: "Nomes diferentes nas contas Whop do comprador",
    processorBlocks: "Pagamentos bloqueados pela processadora",
    relatedAccounts: "Contas vinculadas",
    priorRefunds: "Reembolsos anteriores",
    priorDisputes: "Contestações anteriores",
    confirmedFraud: "Estornos anteriores por fraude",
    packUnusedSubscription: "Pacote de créditos num plano novo quase sem uso",
    stolenCard:
      "Cartão, morada de faturação e IP de três países, sem 3D Secure",
    foreignCardNewAccount:
      "Cartão de país diferente do endereço de cobrança, conta nova, sem 3D Secure",
    missingEvidence: "Dados de risco do pagamento em falta",
  },
};
