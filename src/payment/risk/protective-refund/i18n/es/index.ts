import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Reembolso de protección",
  description:
    "Reembolsa los pagos de una cuenta o una selección. Cancela las suscripciones afectadas y retira los créditos restantes de esas compras.",
  account: "ID de la cuenta",
  payments: "ID de los pagos",
  resume: "ID del caso para continuar",
  validation:
    "Indica una cuenta, una lista de pagos o el caso que quieras retomar.",
  confirm: "Confirmar el reembolso",
  case: "Caso de reembolso",
  complete: "Reembolso completado",
  pending: "Quedan acciones pendientes",
  mailSent: "Correo al cliente enviado",
  mailPending: "Correo al cliente pendiente",
  mailUnconfirmed: "Entrega del correo sin confirmar",
  email: {
    subject: "Te devolvimos el importe del pago con tarjeta",
    refunded:
      "Revisamos todos los pagos con tarjeta para proteger a sus titulares del fraude. Como no pudimos confirmar que el titular hiciera este pago, te devolvimos el importe completo de {{amount}}.",
    refundedAndEnded:
      "Revisamos todos los pagos con tarjeta para proteger a sus titulares del fraude. Como no pudimos confirmar que el titular hiciera este pago, te devolvimos el importe completo de {{amount}} y dimos de baja el plan que se pagó con la tarjeta.",
    options:
      "Esto no es una acusación. Si la tarjeta era tuya, puedes solicitar una revisión en tu cuenta y acreditar tu identidad. Puedes pagar con criptomonedas desde ahora y seguir usando el plan gratuito.",
    crypto: "Pagar con criptomonedas",
    appeal: "Solicitar revisión con un documento de identidad",
  },
};
