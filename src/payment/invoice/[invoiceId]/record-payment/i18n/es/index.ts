import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Facturación",
  tags: {
    payment: "pago",
    invoice: "factura",
  },
  post: {
    title: "Pago manual de registros",
    titleShort: "Pago de registro",
    description:
      "Grabar un pago manual contra una factura. Lo marca como Pagado si está completamente arreglado.",
    form: {
      title: "Pago de registro",
      description:
        "Introduce los datos del pago que quieres registrar en esta factura",
    },
    response: {
      success: "Pagos registrados",
      message: "Mensaje de Estado",
    },
    errors: {
      missingRate:
        "No hay tipo de cambio de {{from}} a {{to}} para el {{date}}. Añádelo en tipos de cambio o indica el tipo en el pago.",
      fxIncomplete:
        "Para un pago en otra divisa, indica la divisa y el importe pagado. El tipo de cambio es opcional.",
      amountMismatch:
        "El importe no coincide con el pago a este tipo. Liquida {{amount}} {{currency}}.",
      bankCurrency:
        "Esta cuenta bancaria opera en {{bankCurrency}}, no en {{paymentCurrency}}. Elige la cuenta o la divisa correcta.",
      amountRequired: "Indica el importe cobrado.",
      writeOffIncomplete: "Elige una cuenta de ajuste e indica un motivo.",
      writeOffWithAdvance:
        "Un pago puede ajustar una diferencia o guardar un exceso, no ambas cosas.",
      writeOffNothingLeft:
        "No queda nada que ajustar: el pago cubre el importe pendiente.",
      writeOffLimit:
        "La diferencia supera el 5% del total del documento. Registra un pago parcial.",
      writeOffAccount:
        "Elige una cuenta activa e imputable de esta empresa para el ajuste. No se admiten cuentas de banco, caja, clientes, proveedores ni anticipos.",
      advanceAccount:
        "Esta empresa no tiene una cuenta activa de anticipos de clientes. Crea una con el tipo Anticipos de clientes.",
      ledgerRequired:
        "Los ajustes y anticipos requieren una factura vinculada a la contabilidad de una empresa.",
      advanceCustomer:
        "Esta factura no indica cliente, así que el exceso no se puede guardar. Vincula primero un contacto.",
      receiptKeyConflict: "Esta clave ya está asociada a otro pago.",
      paymentPrecision:
        "Introduce un importe positivo con un máximo de dos decimales.",
      paymentStatus:
        "Registra pagos de facturas abiertas con un importe positivo.",
      overpayment: "El pago supera el saldo de la factura.",
      fullPayment:
        "Si la factura no está vinculada a una empresa, introduce el importe pendiente completo.",
      issuancePosting:
        "Antes de registrar el pago, contabiliza una cuenta por cobrar por el total de la factura.",
      paymentAccount:
        "Elige una cuenta bancaria o de caja activa de esta empresa.",
      paymentPosting:
        "Revisa la fecha de pago, la moneda de la empresa y las cuentas de registro.",
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      validation: {
        title: "Error de validación",
        description: "Parámetros de pago inválidos",
      },
      server: {
        title: "Error del servidor",
        description: "Ocurrió un error interno del servidor",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      network: {
        title: "Error de red",
        description: "Ocurrió un error de red",
      },
      forbidden: {
        title: "Permiso de pago requerido",
        description:
          "Necesitas permiso para gestionar esta factura y registrar un pago.",
      },
      notFound: {
        title: "No encontrado",
        description: "Factura no encontrada",
      },
      conflict: {
        title: "Conflicto",
        description: "La factura ya se paga o se anula",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin salvar",
      },
    },
    success: {
      title: "Operación completada",
      description: "Pago manual registrado",
    },
  },
  enums: {
    manualPaymentMethod: {
      cash: "Efectivo",
      bankTransfer: "Transferencia bancaria",
      other: "Otro",
    },
  },
  invoiceId: {
    label: "Factura ID",
    description: "ID de la factura para registrar el pago contra",
    placeholder: "Introduce el ID de la factura",
  },
  amount: {
    label: "Cuantía pagada",
    description: "Cuantía recibida",
    placeholder: "0.00",
  },
  method: {
    label: "Método de pago",
    description: "Cómo se recibió el pago",
    placeholder: "Seleccionar método",
  },
  paidAt: {
    label: "Fecha de pago",
    description: "Cuando se recibió el pago",
    placeholder: "Selecciona una fecha",
  },
  receiptKey: {
    label: "Clave de pago",
    description:
      "Usa la misma clave para reintentar este pago. Para otro cobro, usa una clave nueva.",
  },
  accountNodeId: {
    label: "Cuenta de cobro",
    description:
      "Selecciona la cuenta bancaria o de caja donde se recibió el pago.",
    placeholder: "Seleccionar cuenta",
    automatic: "Usar la cuenta predeterminada",
  },
  widget: {
    fxSection: "Otra divisa",
    fxHint:
      "Solo si el dinero llegó en una divisa distinta a la de la factura.",
    convertedAmount: "Liquida {{amount}} de la factura",
    rateHint: "1 {{from}} = {{rate}} {{to}}",
    rateMissing: "No hay tipo guardado para este día. Indica el tipo.",
    difference: "Diferencia",
    backToInvoices: "Volver a facturas",
    retryInvoice: "Reintentar",
    loadingInvoice: "Comprobando el acceso a la factura…",
    details: "Detalles del cobro",
    back: "Atrás",
    submit: "Pago de registro",
    paymentRecorded: "Pago registrado con éxito.",
    viewInvoice: "Ver factura",
    amountDue: "{{amount}} pendiente",
    notOpenTitle: "Esta factura no está abierta",
    notOpenMessage:
      "Solo las facturas emitidas y sin pagar admiten pagos. Emite primero la factura o abre la correcta.",
  },
  writeOffAccountId: {
    label: "Cuenta de ajuste",
    description:
      "Cuenta que absorbe la diferencia, por ejemplo comisiones bancarias o un descuento por pronto pago concedido. Déjala vacía para mantener abierto el resto.",
  },
  writeOffReason: {
    label: "Motivo del ajuste",
    description:
      "Aparece en el asiento, por ejemplo comisión bancaria o descuento del 2% por pronto pago.",
    placeholder: "Comisión bancaria",
  },
  overpaymentAsAdvance: {
    label: "Guardar el exceso como anticipo del cliente",
    description:
      "Registra el importe por encima del saldo como anticipo para aplicarlo en la próxima factura de este cliente.",
  },
  paymentCurrency: {
    label: "Divisa del pago",
    description:
      "Divisa en la que llegó el dinero, si no es la de la factura. Déjalo vacío para usar la divisa de la factura.",
    placeholder: "EUR",
  },
  paymentAmount: {
    label: "Importe en la divisa del pago",
    description: "Importe abonado en tu cuenta en la divisa del pago.",
    placeholder: "0.00",
  },
  exchangeRate: {
    label: "Tipo de cambio",
    description:
      "Valor de 1 unidad de la divisa del pago en la divisa de la factura. Déjalo vacío para usar el tipo guardado de la fecha de pago.",
    placeholder: "1,10",
  },
};
