import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Reglas de pago de Whop",
  description:
    "Consulta cuándo Whop bloquea un pago, solicita 3D Secure o retiene un pago para revisarlo.",
  preAuthorizationOnly: "Solo reglas previas a la autorización",
  cardReviewOnly: "Solo la regla de revisión de pagos con tarjeta elegibles",
  tag: "Riesgo de pagos",
  apply: "Aplicar en Whop",
  applyHelp:
    "Apagado: muestra qué cambiaría. Encendido: crea o actualiza las reglas.",
  submit: "Revisar reglas",
  environment: "Entorno de Whop",
  applied: "Aplicado",
  watchedEmails: "Cuentas vigiladas (tarjeta guardada)",
  rules: "Reglas",
  rule: {
    name: "Regla",
    action: "Acción",
    conditions: "Condiciones",
    change: "Cambio",
    status: "Estado en Whop",
    ruleId: "ID de regla",
    error: "Error",
  },
  change: {
    create: "Crear",
    replace: "Actualizar",
    unchanged: "Al día",
  },
  yes: "Sí",
  no: "No",
  done: "Reglas revisadas.",
  hold: "Pago retenido para revisión",
  decision: {
    capture: "Cobrar",
    void: "Anular",
    review: "Retener para revisión",
  },
  reason: {
    highRiskOffer: "Rechazado antes del cobro: alto riesgo",
    score: "Puntuación de riesgo",
    checkoutPolicy: "Política de pago con tarjeta",
    scoringFailed: "Error en la evaluación de riesgo",
    noCheckout: "No se encontró el checkout",
  },
  outcome: {
    pending: "Esperando a Whop",
    held: "Pendiente de revisión manual",
    captured: "Cobrado",
    voided: "Anulado, sin cargo",
    capturedBeforeVoid: "Cobrado antes de nuestra anulación",
    releasedBeforeCapture: "Liberado antes del cobro",
  },
  errors: {
    decision: "No se pudo decidir sobre el pago retenido: {{error}}",
    unauthorized: "Inicia sesión como administrador.",
    forbidden: "Solo para administradores.",
    notFound: "No se encontró la cuenta de Whop.",
    validation: "Revisa la solicitud.",
    conflict: "Hay otro cambio de reglas en curso. Inténtalo de nuevo.",
    server: "No se pudieron revisar las reglas de Whop.",
    network: "Error de red. Inténtalo de nuevo.",
    unsaved: "Cambios sin guardar.",
    unknown: "Algo salió mal.",
  },
  email: {
    declined:
      "Rechazamos el pago de {{amount}} antes de cargarlo en tu tarjeta.",
    paymentOptions: "Ver opciones de pago",
    subject: "Cancelamos tu pago. No se te cobró nada.",
    cancelled:
      "No pudimos verificar el pago con tarjeta de {{amount}}, así que lo cancelamos antes de que se moviera el dinero. No se hizo ningún cargo a tu tarjeta.",
    free: "Puedes seguir usando el plan gratuito.",
    options:
      "Para conseguir tu suscripción igualmente: verifica tu identidad ahora y vuelve a intentarlo con la tarjeta. O paga directamente con cripto.",
    verifyButton: "Verificar mi identidad",
    cryptoButton: "Pagar con cripto",
  },
};
