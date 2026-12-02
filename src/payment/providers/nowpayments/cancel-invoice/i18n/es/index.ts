import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Cancelar factura de criptomonedas",
  action: "Cancelar factura",
  description:
    "La factura vencerá en la aplicación. NOWPayments aún puede recibir fondos a través del enlace original. Si llega un pago después de la cancelación, habrá que revisar si procede el reembolso.",
  transactionId: "ID de la transacción",
  userId: "ID de la cuenta",
  success: "Factura cancelada en la aplicación",
  error: "No se pudo cancelar la factura",
  unavailable:
    "Solo puedes cancelar las facturas pendientes de NOWPayments que sigan sin pagar.",
  adminRequired: "Solo un administrador puede cancelar esta factura.",
  retry: "Vuelve a intentarlo en un momento.",
  refundReview:
    "Se recibió un pago tardío en criptomonedas. Consulta con NOWPayments si es posible reembolsarlo.",
};
