import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "pago", bill: "factura", ap: "cuentas por pagar" },
  post: {
    title: "Pagar factura",
    titleShort: "Pagar factura",
    description:
      "Paga una factura de proveedor aprobada en su totalidad o en parte. Ajusta una pequeña diferencia o guarda el exceso como anticipo.",
    billId: {
      label: "Factura",
      description: "La factura que quieres marcar como pagada.",
    },
    errors: {
      amountPrecision:
        "Introduce un importe positivo con cuatro decimales como máximo.",
      alreadySettled: "Esta factura ya no tiene importe pendiente.",
      overpayment: "El pago supera el importe pendiente de la factura.",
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
        "Esta empresa no tiene una cuenta activa de anticipos a proveedores. Crea una con el tipo Anticipos a proveedores.",
      approvalPosting:
        "Registra el asiento de aprobación antes de pagar esta factura.",
      paymentAccount:
        "Elige una cuenta bancaria o de caja activa de esta empresa.",
      paymentPosting:
        "Revisa la fecha de pago, la moneda de la empresa y las cuentas de registro.",
      validation: {
        title: "Error de validación",
        description: "Entrada inválida",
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
      description: "Pago contabilizado",
    },
    response: {
      amountPaid: "Pagado hasta ahora",
      openAmount: "Pendiente",
      writtenOff: "Ajustado",
      advance: "Anticipo al proveedor",
      status: "Estado",
      paidAt: "Fecha de pago",
    },
    widget: {
      partialRecorded: "Pago parcial registrado. Quedan pendientes {{amount}}.",
      openAmount: "{{amount}} pendiente",
      difference: "Diferencia",
      back: "Atrás",
      details: "Detalles del pago",
      loadingBill: "Cargando factura…",
      retry: "Volver a intentar",
      submit: "Registrar pago",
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
    },
  },
  accountNodeId: {
    label: "Cuenta bancaria o de caja",
    description:
      "Deja el campo vacío para usar la cuenta de pago predeterminada.",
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
};
