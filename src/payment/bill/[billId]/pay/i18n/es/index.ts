import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "pago", bill: "factura", ap: "cuentas por pagar" },
  post: {
    title: "Registrar pago",
    titleShort: "Registrar pago",
    description:
      "Registra un pago total o parcial de una factura aprobada. Puedes ajustar una diferencia pequeña o conservar un exceso como anticipo.",
    billId: {
      label: "Factura",
      description: "La factura que quieres marcar como pagada.",
    },
    errors: {
      requestKeyConflict: "Esta clave ya pertenece a otra solicitud.",
      missingRate:
        "No hay tipo de cambio de {{from}} a {{to}} para el {{date}}. Añádelo en tipos de cambio o indica el tipo en el pago.",
      fxIncomplete:
        "Para un pago en otra divisa, indica la divisa y el importe pagado. El tipo de cambio es opcional.",
      amountMismatch:
        "El importe no coincide con el pago a este tipo. Liquida {{amount}} {{currency}}.",
      bankCurrency:
        "Esta cuenta bancaria opera en {{bankCurrency}}, no en {{paymentCurrency}}. Elige la cuenta o la divisa correcta.",
      amountPrecision:
        "Introduce un importe positivo con cuatro decimales como máximo.",
      changedMeanwhile:
        "El importe pendiente de esta factura acaba de cambiar. Vuelve a cargar la remesa y revísala.",
      alreadySettled: "Esta factura ya no tiene importe pendiente.",
      overpayment: "El pago supera el importe pendiente de la factura.",
      writeOffIncomplete: "Elige una cuenta de ajuste e indica un motivo.",
      writeOffWithAdvance:
        "Un pago puede ajustar una diferencia o guardar un exceso, no ambas cosas.",
      writeOffNothingLeft:
        "No queda nada que ajustar: el pago cubre el importe pendiente.",
      writeOffLimit:
        "La diferencia supera el 5% del total del documento. Registra un pago parcial.",
      discountAccount:
        "La cuenta {{code}} para descuentos recibidos está desactivada. Actívala en el plan de cuentas y registra el pago de nuevo.",
      writeOffAccount:
        "Elige una cuenta activa e imputable de esta empresa para el ajuste. No se admiten cuentas de banco, caja, clientes, proveedores ni anticipos.",
      advanceAccount:
        "Esta empresa no tiene una cuenta activa de anticipos a proveedores. Crea una con el tipo Anticipos a proveedores.",
      approvalPosting:
        "Registra el asiento de aprobación antes de pagar esta factura.",
      paymentAccount:
        "Elige una cuenta bancaria o de caja activa de esta empresa, o su cuenta de aportaciones del titular.",
      paymentPosting:
        "Revisa la fecha de pago, la moneda de la empresa y las cuentas de registro.",
      validation: {
        title: "Error de validación",
        description: "Datos no válidos",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para pagar facturas.",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Necesitas permisos de contabilidad o administración.",
      },
      conflict: {
        title: "No se puede pagar la factura",
        description:
          "Solo se pueden pagar facturas aprobadas con importe pendiente.",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudo registrar el pago.",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      network: { title: "Error de red", description: "Comprueba tu conexión" },
      notFound: {
        title: "Factura no encontrada",
        description: "Esta factura no existe.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Factura pagada",
      description: "Ya no queda nada pendiente en esta factura.",
    },
    response: {
      amountPaid: "Pagado hasta ahora",
      openAmount: "Pendiente",
      discount: "Descuento aplicado",
      discountMissed: "Descuento no aplicado",
      discountUntil: "Descuento hasta",
      writtenOff: "Ajustado",
      advance: "Anticipo al proveedor",
      status: "Estado",
      paidAt: "Fecha de pago",
    },
    widget: {
      openBill: "Abrir esta factura",
      pickAccount: "Elige una cuenta",
      special: "¿Pagaste otro importe o en otra moneda?",
      reviewPayment: "Registrar pago",
      bookingSummary: "Se registrará un pago de {{amount}} para {{bill}}.",
      fxSection: "Otra divisa",
      fxHint: "Solo si pagaste en una divisa distinta a la de la factura.",
      convertedAmount: "Liquida {{amount}} de la factura",
      rateHint: "1 {{from}} = {{rate}} {{to}}",
      rateMissing: "Falta el tipo de cambio para esta fecha. Indícalo aquí.",
      discountTaken: "Descuento de {{amount}} aplicado.",
      discountOffer: "Pagar {{amount}} hasta el {{date}}",
      partialRecorded: "Pago parcial registrado. Quedan pendientes {{amount}}.",
      openAmount: "{{amount}} pendiente",
      difference: "Diferencia",
      back: "Atrás",
      details: "Detalles del pago",
      loadingBill: "Cargando factura…",
      retry: "Volver a intentar",
      submit: "Registrar pago",
      paid: "Pago registrado: {{amount}} a {{supplier}}.",
      paymentRecorded: "Pago registrado",
    },
  },
  enums: {
    billStatus: {
      DRAFT: "Borrador",
      RECEIVED: "Recibida",
      APPROVED: "Aprobada",
      PAID: "Pagada",
      DISPUTED: "En disputa",
      VOIDED: "Anulada",
    },
  },
  accountNodeId: {
    label: "Pagado desde",
    description:
      "Una cuenta bancaria o de caja de la empresa, o el dinero privado del titular si pagó de su bolsillo. Deja el campo vacío para usar la cuenta de pago predeterminada.",
  },
  paidAt: {
    label: "Fecha de pago",
    description: "Fecha en que se realizó el pago",
    placeholder: "2024-01-31",
  },
  amount: {
    label: "Importe pagado",
    description: "Déjalo vacío para pagar todo el importe pendiente.",
    placeholder: "0,00",
  },
  writeOffAccountId: {
    label: "Cuenta de ajuste",
    description:
      "Cuenta que absorbe la diferencia, por ejemplo comisiones bancarias o un descuento por pronto pago concedido. Déjala vacía para mantener abierto el resto.",
  },
  reference: {
    label: "Concepto de la transferencia",
    description:
      "El texto de la transferencia. Queda en el asiento para que encuentres el pago.",
    placeholder: "Opcional",
  },
  writeOffReason: {
    label: "Motivo del ajuste",
    description:
      "Aparece en el asiento, por ejemplo comisión bancaria o descuento del 2% por pronto pago.",
    placeholder: "Comisión bancaria",
  },
  overpaymentAsAdvance: {
    label: "Guardar el exceso como anticipo al proveedor",
    description:
      "Registra el importe por encima del saldo como anticipo para aplicarlo en la próxima factura de este proveedor.",
  },
  paymentCurrency: {
    label: "Divisa del pago",
    description:
      "Divisa en la que pagaste, si no es la de la factura. Déjalo vacío para usar la divisa de la factura.",
    placeholder: "EUR",
  },
  paymentAmount: {
    label: "Importe en la divisa del pago",
    description: "Importe cargado en tu cuenta en la divisa del pago.",
    placeholder: "0.00",
  },
  exchangeRate: {
    label: "Tipo de cambio",
    description:
      "Valor de 1 unidad de la divisa del pago en la divisa de la factura. Déjalo vacío para usar el tipo guardado de la fecha de pago.",
    placeholder: "1,10",
  },
  requestKey: {
    label: "Clave de solicitud",
    description:
      "Envía la misma clave para reintentar sin registrar dos veces. Usa una clave nueva para la siguiente.",
  },
};
