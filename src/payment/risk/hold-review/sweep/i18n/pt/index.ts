import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mail: {
    amountState: "Pagamento no cartão reservado de {{amount}}: {{state}}.",
    state: "Pagamento no cartão reservado: {{state}}.",
    failed: "Não foi possível confirmar a decisão",
    age: "Duração da autorização",
    risk: "Pontuação de risco",
    account: "Conta",
    plan: "Plano",
    why: "Motivo",
    needs: "Precisa de atenção",
    review:
      "Revise o risco do pagamento e confirme se a Whop fez a cobrança ou ainda retém o valor.",
    done: "Nenhuma ação adicional",
    voidNext:
      "A autorização foi cancelada. Nenhuma cobrança precisa de estorno.",
    handled: "A autorização já foi tratada.",
  },
  title: "Autorizações pendentes da Whop",
  description:
    "Localize pagamentos com cartão pendentes para capturá-los ou cancelá-los.",
  dryRun: "Somente prévia",
  submit: "Verificar autorizações",
  matched: "Autorizações em aberto",
  handled: "Decisões enviadas",
  overdue: "Autorizações atrasadas",
  overdueAlert:
    "Uma autorização de pagamento com cartão na Whop está em aberto há mais de {{minutes}} minutos.",
  error: "Não foi possível verificar as autorizações da Whop.",
};
