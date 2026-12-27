import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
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
