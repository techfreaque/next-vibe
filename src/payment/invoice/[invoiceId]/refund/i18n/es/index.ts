import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "pago", invoice: "factura" },
  title: "Saldar el crédito del cliente",
  description:
    "Devuelve al cliente lo que pagó de más en una factura, por ejemplo tras una nota de crédito, o guárdalo para su próxima factura.",
  invoiceId: {
    label: "Factura",
    description: "La factura pagada en la que el cliente tiene saldo a favor",
  },
  use: {
    label: "¿Qué haces con el dinero?",
    description: "Devolverlo o guardarlo para la próxima factura del cliente",
  },
  enums: {
    use: {
      payBack: "Devolverlo",
      nextInvoice: "Guardarlo para la próxima factura",
    },
  },
  amount: {
    label: "Importe",
    description: "Déjalo vacío para saldar todo el crédito",
  },
  date: {
    label: "Fecha de devolución",
    description: "El día en que el dinero sale de tu cuenta",
  },
  accountNodeId: {
    label: "Desde la cuenta",
    description: "Déjalo vacío para usar tu cuenta bancaria principal",
  },
  response: {
    settledAmount: "Importe saldado",
    remainingCredit: "Saldo a favor restante",
    currency: "Moneda",
  },
  success: {
    title: "Crédito saldado",
    description: "El crédito del cliente queda saldado en los libros.",
  },
  widget: {
    owed: "El cliente pagó {{amount}} de más.",
    back: "Volver a la factura",
    payBack: "Registrar la devolución",
    keep: "Guardar el crédito",
    paidBack:
      "{{amount}} registrados como devueltos. Si aún no lo has hecho, envía el dinero desde tu banco.",
    kept: "Guardas {{amount}}. Podrás descontarlo de la próxima factura abierta del cliente.",
  },
  problems: {
    amount:
      "Escribe un importe entre un céntimo y el saldo a favor del cliente.",
    date: "La fecha de devolución no puede estar en el futuro.",
    bankAccount: "Elige una cuenta de banco o caja activa de esta empresa.",
    advanceAccount:
      "Esta empresa no tiene cuenta de anticipos recibidos. Créala en el plan de cuentas o devuelve el dinero.",
    noCustomer:
      "Esta factura no tiene cliente, así que el crédito no puede esperar a otra factura. Devuélvelo.",
    missingRate:
      "Falta el tipo de cambio de ese día. Añádelo en tipos de cambio.",
    posting:
      "Revisa la fecha, el período contable abierto y las cuentas de la factura.",
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Algunos campos no son válidos",
    },
    network: { title: "Error de red", description: "Comprueba tu conexión" },
    unauthorized: {
      title: "No has iniciado sesión",
      description: "Inicia sesión para gestionar facturas",
    },
    forbidden: {
      title: "Sin acceso",
      description: "Necesitas permiso para gestionar esta factura",
    },
    notFound: {
      title: "Factura no encontrada",
      description: "Esta factura no existe",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudo saldar el crédito",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ha ocurrido algo inesperado",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Aún no has guardado tus cambios",
    },
    conflict: {
      title: "El cliente no tiene saldo a favor en esta factura",
      description: "Solo se puede saldar lo pagado por encima de la factura",
    },
  },
};
