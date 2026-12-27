import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Regras de pagamento da Whop",
  description:
    "Veja quando a Whop bloqueia um pagamento, pede autenticação 3D Secure ou retém um pagamento para análise.",
  preAuthorizationOnly: "Somente regras antes da autorização",
  cardReviewOnly:
    "Somente a regra de análise de pagamentos elegíveis com cartão",
  tag: "Risco de pagamentos",
  apply: "Aplicar na Whop",
  applyHelp:
    "Desligado: mostra o que mudaria. Ligado: cria ou atualiza as regras.",
  submit: "Verificar regras",
  environment: "Ambiente Whop",
  applied: "Aplicado",
  watchedEmails: "Contas sob vigilância (cartão salvo)",
  rules: "Regras",
  rule: {
    name: "Regra",
    action: "Ação",
    conditions: "Condições",
    change: "Alteração",
    status: "Estado na Whop",
    ruleId: "ID da regra",
    error: "Erro",
  },
  change: {
    create: "Criar",
    replace: "Atualizar",
    unchanged: "Atualizada",
  },
  yes: "Sim",
  no: "Não",
  done: "Regras verificadas.",
  hold: "Pagamento retido para análise",
  decision: {
    capture: "Cobrar",
    void: "Cancelar",
    review: "Reter para análise",
  },
  reason: {
    highRiskOffer: "Recusado antes da cobrança: risco alto",
    score: "Pontuação de risco",
    checkoutPolicy: "Política de pagamento com cartão",
    scoringFailed: "Falha na avaliação de risco",
    noCheckout: "Checkout não encontrado",
  },
  outcome: {
    pending: "À espera da Whop",
    held: "Aguardando análise manual",
    captured: "Cobrado",
    voided: "Cancelado, nada cobrado",
    capturedBeforeVoid: "Cobrado antes do nosso cancelamento",
    releasedBeforeCapture: "Liberado antes da cobrança",
  },
  errors: {
    decision: "Não foi possível decidir sobre o pagamento retido: {{error}}",
    unauthorized: "Entre como administrador.",
    forbidden: "Acesso só para administradores.",
    notFound: "Conta Whop não encontrada.",
    validation: "Verifique o pedido.",
    conflict: "Outra alteração de regras está em curso. Tente de novo.",
    server: "Não foi possível verificar as regras da Whop.",
    network: "Erro de rede. Tente de novo.",
    unsaved: "Alterações não guardadas.",
    unknown: "Algo deu errado.",
  },
  email: {
    declined:
      "Recusámos o pagamento de {{amount}} antes de cobrar o seu cartão.",
    paymentOptions: "Ver opções de pagamento",
    subject: "Cancelamos o seu pagamento. Nada foi cobrado.",
    cancelled:
      "Não conseguimos confirmar o pagamento com cartão de {{amount}}, por isso o cancelamos antes de qualquer cobrança. O seu cartão não foi debitado.",
    free: "Pode continuar a usar o plano gratuito.",
    options:
      "Para ter a sua assinatura mesmo assim: confirme agora a sua identidade e tente de novo com o cartão. Ou pague direto em cripto.",
    verifyButton: "Confirmar a minha identidade",
    cryptoButton: "Pagar com cripto",
  },
};
