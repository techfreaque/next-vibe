import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  vatReview: {
    action: "Revisar el IVA del proveedor",
    useSupplierVat: "Usar el IVA de la factura del proveedor",
    help: "Elige el IVA del proveedor o la inversión del sujeto pasivo calculada a partir del pago bancario. Esta revisión no genera una deducción.",
    reason: "Motivo del tratamiento fiscal",
    reasonRequired: "Indica el motivo de este tratamiento fiscal.",
    unavailable:
      "La revisión requiere una factura con IVA vinculada al pago bancario contabilizado.",
    save: "Guardar revisión del IVA",
    saved: "Revisión del IVA guardada.",
  },
  approvalIntent: "Acción sobre la factura",
  statusChanged:
    "El estado de la factura ha cambiado. Vuelve a abrirla y comprueba su estado.",
  approveNow: "Aprobar ahora mismo",
  approveNowHelp:
    "Contabiliza el borrador en un solo paso en lugar de anotar solo que llegó.",
  receiveOnly: "Solo marcar como recibida",
  receiveBill: "Marcar factura como recibida",
  supplierDocument: {
    confirmMissing: "Confirmar que no hay justificante del proveedor",
    confirmSeparate: "Confirmar que es un cargo distinto",
    missingHelp:
      "Comprueba el justificante bancario. La aprobación contabiliza el importe bruto sin deducir el IVA.",
    required:
      "Vincula el justificante del proveedor o confirma que no está disponible. La aprobación a partir del banco requiere el importe bruto verificado y ningún asiento de IVA.",
    possibleDuplicate:
      "Un borrador bancario o un justificante del proveedor tiene datos similares. Vincula el justificante o confirma que es un cargo distinto.",
  },
  threeWayMatch: {
    accept: "Aceptar la diferencia de precio con el pedido",
    acceptHelp:
      "El precio facturado difiere más de un 2% del precio del pedido. Compruébalo antes con el proveedor.",
    foreignLine:
      'La línea "{{line}}" apunta a una línea de pedido de otra empresa o moneda.',
    quantity:
      'La línea "{{line}}" factura más de lo recibido y aún no facturado. Registra antes la recepción o reduce la cantidad.',
    price:
      'La línea "{{line}}" difiere más de un 2% del precio del pedido. Confirma la diferencia de precio para aprobar.',
    missingRate:
      "Falta el tipo de cambio de la moneda de la factura en su fecha. Añádelo y vuelve a aprobar.",
    priceDifferenceLine: "Diferencia de precio: {{line}}",
  },
  reverseCharge: {
    automatic:
      "El proveedor tiene configurada la autoliquidación alemana al 19 %. Comprueba la fecha y, si procede, la base en EUR.",
    eurBase: "Base imponible en EUR al tipo de cambio del § 16.6 UStG",
    taxDate: "Fecha del IVA según el § 13b si difiere de la fecha de factura",
    review:
      "Comprueba el país del proveedor. Si la factura incluye impuesto, introduce la base y el tipo comprobados.",
    title: "Inversión del sujeto pasivo (opcional)",
    base: "Base imponible en la moneda de la factura",
    rate: "Tipo de IVA (%)",
    help: "En una factura recibida bajo el régimen alemán de pequeñas empresas, indica ambos valores solo tras confirmar que procede la inversión del sujeto pasivo. El IVA se registra como gasto y como deuda tributaria.",
    invalid:
      "Indica la base y el tipo confirmados de una factura recibida bajo el régimen alemán de pequeñas empresas.",
    cost: "IVA no deducible por inversión del sujeto pasivo",
  },
  existingBooking: {
    title: "Pago ya contabilizado",
    choice: "Pago bancario de esta factura",
    choiceHelp:
      "Varios pagos ya contabilizados encajan con esta factura. Elige el suyo.",
    chooseRequired:
      "Encajan varios pagos contabilizados. Elige uno y vuelve a aprobar.",
    choiceUnavailable:
      "Ese pago ya no encaja con la factura. Recarga la factura y elige de nuevo.",
    onApproval:
      "Pagada el {{date}} ({{amount}}) y ya contabilizada desde el banco. Al aprobar, la factura queda como justificante de ese asiento. Nada se contabiliza dos veces.",
    linkedResult:
      "Factura adjunta al pago del {{date}} ({{amount}}). Sin asiento nuevo.",
    pick: "{{date}} · {{amount}} · {{counterparty}}",
  },
  tags: { payment: "pago", bill: "factura", ap: "cuentas pagaderas" },
  enums: {
    billSettlement: {
      LEDGER: "Contabilizada como factura de proveedor",
      EXISTING_BOOKING: "Adjunta al asiento del banco",
    },
    billStatus: {
      DRAFT: "Borrador",
      RECEIVED: "Recibida",
      APPROVED: "Aprobada",
      PAID: "Pagada",
      DISPUTED: "Controversias",
      VOIDED: "Anulada",
    },
  },
  post: {
    title: "Aprobar factura",
    titleShort: "Aprobar factura",
    description:
      "Actualiza el estado de una factura de proveedor en borrador o recibida.",
    billId: {
      label: "ID de factura",
      description: "Factura que quieres aprobar",
    },
    errors: {
      existingPosting:
        "Concilia el asiento existente de esta factura antes de aprobarla.",
      lineTotalsReview:
        "Las líneas no coinciden con el importe neto, el IVA o el total registrado. Revisa la factura original del proveedor antes de aprobarla.",
      billLines:
        "Añade líneas con un total positivo y usa cuentas de gastos activas de esta empresa.",
      posting:
        "Revisa los importes, la moneda de la empresa, el periodo contable y las cuentas de registro.",
      validation: {
        title: "Error de validación",
        description: "ID de factura no válido",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para aprobar facturas",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Necesitas permisos de contabilidad o administración",
      },
      conflict: {
        title: "Ya aprobada",
        description: "La factura ya está aprobada o pagada",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudo aprobar la factura",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      network: { title: "Error de red", description: "Comprueba tu conexión" },
      notFound: {
        title: "Factura no encontrada",
        description: "Esta factura no existe",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Factura aprobada",
      description: "Se ha actualizado el estado de la factura",
    },
    response: {
      status: "Nuevo estado",
      journalEntryId: "ID del asiento contable",
    },
    widget: {
      back: "Atrás",
      submit: "Aprobar factura",
      confirmTitle: "¿Aprobar esta factura?",
      confirmDescription:
        "La factura se contabiliza como gasto y queda lista para pagar. No se envía dinero.",
      confirmButton: "Sí, aprobar",
      cancelButton: "Cancelar",
      approved: "Estado de la factura actualizado",
    },
  },
};
