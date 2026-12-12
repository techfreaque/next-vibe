import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Finalizar la suscripción ahora",
  action: "Finalizar ahora",
  description:
    "Finaliza una suscripción tras un reembolso total o una disputa de pago.",
  confirm:
    "El cliente perderá el acceso de inmediato. Se detendrán los cobros recurrentes de esta suscripción.",
  subscriptionId: "ID de la suscripción",
  paymentId: "ID del pago",
  endedAt: "Fecha de finalización",
  ended: "Suscripción finalizada",
  errors: {
    unauthorized: "Inicia sesión para continuar.",
    forbidden: "Solo un administrador puede finalizar esta suscripción.",
    validation: "Introduce identificadores válidos de suscripción y de pago.",
    notFound: "No se encontró la suscripción.",
    conflict:
      "Este pago ya no permite finalizar la suscripción. Actualiza la lista y revisa el último pago.",
    server: "No se pudo finalizar la suscripción.",
    provider: "El proveedor de pagos no pudo confirmar la cancelación.",
    unsaved: "Los cambios no se han guardado.",
  },
};
