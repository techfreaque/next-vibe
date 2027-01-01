import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  localCheckout: {
    waiting: "Aguardando seu pagamento",
    description:
      "Conclua o pagamento na aba da Whop. O resultado aparecerá aqui automaticamente.",
    open: "Abrir checkout da Whop",
    failed: "Pagamento recusado",
    closed: "Este checkout está encerrado",
  },
  errors: {
    notConfigured:
      "Os pagamentos com cartão via Whop ainda não estão configurados.",
    productNotFound:
      "Por enquanto, este produto não está disponível para compra com cartão.",
    userNotFound: "Conta não encontrada.",
    checkoutFailed: "Não foi possível abrir o pagamento com cartão: {{error}}",
    webhookInvalidSignature: "A assinatura do webhook da Whop é inválida.",
    webhookInvalidPayload:
      "Não foi possível ler os dados do webhook da Whop: {{error}}",
    membershipFailed:
      "Não foi possível carregar a assinatura na Whop: {{error}}",
    cancelFailed:
      "Não deu para cancelar seu plano agora, então ele continua renovando. Tente de novo em um minuto ou escreva para nós e a gente cancela.",
    catalogFailed: "Não foi possível sincronizar o catálogo da Whop: {{error}}",
  },
};
