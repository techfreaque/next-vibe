import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Reembolso de proteção",
  description:
    "Reembolse os pagamentos da conta ou os selecionados. Encerre as assinaturas afetadas e retire os créditos restantes dessas compras.",
  account: "ID da conta",
  payments: "IDs dos pagamentos",
  resume: "ID do caso a retomar",
  validation:
    "Informe uma conta, uma lista de pagamentos ou um caso para retomar.",
  confirm: "Confirmar reembolso",
  case: "Caso de reembolso",
  complete: "Reembolso concluído",
  pending: "Algumas ações ainda estão pendentes",
  mailSent: "E-mail ao cliente enviado",
  mailPending: "E-mail ao cliente pendente",
  mailUnconfirmed: "Entrega do e-mail ao cliente não confirmada",
  email: {
    subject: "Estornamos sua compra no cartão",
    refunded:
      "Conferimos todos os pagamentos com cartão para proteger os titulares contra fraudes. Como não conseguimos confirmar que o titular fez esse pagamento, estornamos o valor integral de {{amount}}.",
    refundedAndEnded:
      "Conferimos todos os pagamentos com cartão para proteger os titulares contra fraudes. Como não conseguimos confirmar que o titular fez esse pagamento, estornamos o valor integral de {{amount}} e encerramos a assinatura paga com o cartão.",
    options:
      "Isso não é uma acusação. Se o cartão era seu, você pode pedir uma revisão pela sua conta e confirmar sua identidade. Você já pode pagar com criptomoeda e continuar usando o plano gratuito.",
    crypto: "Pagar com criptomoeda",
    appeal: "Pedir revisão com verificação de identidade",
  },
};
