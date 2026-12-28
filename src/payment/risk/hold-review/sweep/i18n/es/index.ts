import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mail: {
    amountState: "Pago con tarjeta autorizado por {{amount}}: {{state}}.",
    state: "Pago con tarjeta autorizado: {{state}}.",
    failed: "No se pudo confirmar la decisión",
    age: "Tiempo de autorización",
    risk: "Puntuación de riesgo",
    account: "Cuenta",
    plan: "Plan",
    why: "Motivo",
    needs: "Requiere atención",
    review:
      "Revisa el riesgo del pago y confirma si Whop hizo el cobro o sigue reteniendo el importe.",
    done: "Sin más acciones",
    voidNext: "Se anuló la autorización. No hay ningún cobro que devolver.",
    handled: "La autorización ya se gestionó.",
  },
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
