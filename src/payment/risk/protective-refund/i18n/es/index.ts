import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Reembolso de protección",
  description:
    "Reembolsa los pagos de una cuenta o una selección. Cancela las suscripciones afectadas y retira los créditos restantes de esas compras.",
  account: "ID de la cuenta",
  payments: "ID de los pagos",
  reason: "Motivo",
  reasonHint: "Por qué se devuelve el dinero. Queda guardado en el caso.",
  reasonMissing: "Escribe por qué se devuelve el dinero.",
  reasons: {
    threeCountries:
      "La tarjeta, la dirección de facturación y la IP eran de tres países, sin 3D Secure.",
    newBuyerAccounts:
      "Después de esta compra alguien probó otra tarjeta con otro perfil de Whop.",
    cardTesting:
      "Después de esta compra la cuenta probó varias tarjetas más con nombres distintos.",
    unusedPlanPack:
      "Se compró un paquete de créditos sobre un plan nuevo casi sin usar.",
    blockedCard:
      "La tarjeta es de una cuenta con los pagos con tarjeta bloqueados.",
    issuerFlag:
      "El banco o el titular de la tarjeta señaló un pago de esta cuenta.",
  },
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
  byHand: {
    title: "Reembolsado a mano",
    description:
      "Registra un reembolso en criptomonedas que ya enviaste desde el monedero. Se contabiliza, se retiran los créditos y se cierra el caso. Aquí no se envía dinero.",
    payment: "ID del pago",
    amount: "Importe devuelto",
    amountHint: "En la moneda del pago.",
    reference: "ID de la transacción",
    referenceHint: "El ID de tu envío en la cadena de bloques.",
    submit: "Registrar reembolso",
    saved: "Reembolso registrado",
    recordedBy: "Registrado por",
    errorTitle: "Reembolso no registrado",
    notOpen:
      "No hay ningún pago en criptomonedas pendiente de reembolso preventivo con este ID.",
    tooMuch: "El importe es mayor que el pago.",
    referenceUsed: "Este ID de transacción ya pertenece a otro reembolso.",
    notSaved:
      "No se pudo registrar el reembolso. Inténtalo de nuevo con el mismo ID de transacción.",
  },
  email: {
    paymentSubject: "Te devolvimos tu pago",
    paymentRefunded: "Te hemos devuelto {{amount}}.",
    paymentRefundedAndEnded:
      "Te hemos devuelto {{amount}} y hemos dado de baja el plan que se pagó con ese importe.",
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
