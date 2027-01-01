import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  localCheckout: {
    waiting: "Esperando tu pago",
    description:
      "Completa el pago en la pestaña de Whop. El resultado aparecerá aquí automáticamente.",
    open: "Abrir el pago de Whop",
    failed: "Pago rechazado",
    closed: "Este pedido está cerrado",
  },
  errors: {
    notConfigured: "El pago con tarjeta vía Whop aún no está configurado.",
    productNotFound:
      "Este producto no se puede comprar con tarjeta ahora mismo.",
    userNotFound: "Cuenta no encontrada.",
    checkoutFailed: "No se pudo abrir el pago con tarjeta: {{error}}",
    webhookInvalidSignature: "La firma del webhook de Whop no es válida.",
    webhookInvalidPayload: "No se pudo leer el webhook de Whop: {{error}}",
    membershipFailed: "No se pudo cargar la membresía de Whop: {{error}}",
    cancelFailed:
      "No se ha podido cancelar tu plan, así que sigue renovándose. Prueba otra vez en un minuto o escríbenos y lo cancelamos nosotros.",
    catalogFailed: "No se pudo sincronizar el catálogo de Whop: {{error}}",
  },
};
