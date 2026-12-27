import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Autorizaciones pendientes de Whop",
  description: "Busca pagos con tarjeta pendientes para cobrarlos o anularlos.",
  dryRun: "Solo vista previa",
  submit: "Revisar autorizaciones",
  matched: "Autorizaciones abiertas",
  handled: "Decisiones enviadas",
  overdue: "Autorizaciones atrasadas",
  overdueAlert:
    "Una autorización de pago con tarjeta en Whop lleva abierta más de {{minutes}} minutos.",
  error: "No se pudieron revisar las autorizaciones de Whop.",
};
