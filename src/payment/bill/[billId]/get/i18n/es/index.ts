import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "pago", bill: "factura", ap: "cuentas pagaderas" },
  get: {
    title: "Detalles de la factura",
    titleShort: "Detalles de la factura",
    description:
      "Obtenga una factura de proveedor con todos los artículos de línea",
    billId: { label: "Bill ID", description: "La cuenta para recuperar" },
    errors: {
      validation: {
        title: "Error de validación",
        description: "factura inválida ID",
      },
      unauthorized: {
        title: "No se registró",
        description: "Inicie sesión para ver las facturas",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No es miembro de esta empresa",
      },
      conflict: { title: "Conflicto", description: "Conflicto de datos" },
      server: {
        title: "Error del servidor",
        description: "No podía cargar la cuenta",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      network: { title: "Error de red", description: "Comprueba tu conexión" },
      notFound: {
        title: "Bill no se encontró",
        description: "Esta medida no existe",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Bill Cargado",
      description: "Detalles de la factura recuperados",
    },
    response: {
      id: "ID",
      companyId: "Company ID",
      supplierName: "Proveedor",
      supplierVatNumber: "Proveedor VAT",
      billNumber: "Número de facturas",
      billDate: "Fecha del proyecto",
      dueDate: "Fecha prevista",
      currency: "Moneda",
      subtotal: "Subtotal",
      taxAmount: "Impuestos",
      total: "Total",
      status: "Situación",
      notes: "Notas",
      journalEntryId: "Journal Entry",
      paidAt: "Pagado en",
      amountPaid: "Pagado hasta ahora",
      openAmount: "Pendiente",
      createdAt: "Creado",
      updatedAt: "Actualizado",
      lines: "Temas de línea",
      lineId: "Línea ID",
      lineDescription: "Descripción",
      quantity: "Qty",
      unitPrice: "Precio unitario",
      expectedVendorTierUnitPrice:
        "Precio unitario vigente del tramo del proveedor",
      taxRate: "Tasa de impuestos",
      lineTaxAmount: "Impuestos",
      lineTotal: "Total",
    },
  },
  enums: {
    existingBooking: {
      LINKED: "Justificante de un pago contabilizado",
      ON_APPROVAL: "Pago ya contabilizado",
      CHOOSE: "Elige el pago",
    },
    billStatus: {
      DRAFT: "Proyecto",
      RECEIVED: "Recibidos",
      APPROVED: "Aprobados",
      PAID: "Pagado",
      DISPUTED: "Controversias",
      VOIDED: "Anulada",
    },
  },
  widget: {
    existingBooking: {
      linked:
        "Pagada el {{date}} ({{amount}}). Ese pago ya estaba contabilizado y la factura queda como su justificante. Nada se contabilizó dos veces.",
      onApproval:
        "Pagada el {{date}} ({{amount}}) y ya contabilizada desde el banco. Al aprobar se adjunta a ese asiento en lugar de contabilizarla otra vez.",
      choose:
        "Encajan varios pagos contabilizados, el más cercano el {{date}} ({{amount}}). Eliges el correcto al aprobar.",
      journal: "Asiento: {{numbers}}",
    },
    vendorTierDifference:
      "El precio unitario de la factura ({{bill}}) difiere del precio vigente del tramo del proveedor ({{tier}}).",
    lineReviewRequired:
      "La suma de las líneas no coincide con el total registrado. Revise la factura original del proveedor antes de editarla o aprobarla.",
    removeAction: "Eliminar",
    removeLine: "Eliminar {{description}}",
    grossTotal: "Importe total bruto",
    taxPending:
      "El impuesto del proveedor está pendiente. Confirma el importe documentado antes de recibir o contabilizar la factura.",
    confirmSupplierTax: "Confirmar impuesto del proveedor",
    bankDocumentMissing:
      "Falta el justificante del proveedor. Vincúlalo aquí o confirma el importe bruto con el justificante bancario al aprobar.",
    bankDocumentTaxReview:
      "Justificante del proveedor vinculado después de contabilizar. Revisa por separado cualquier reclasificación fiscal o contable. El asiento original sigue vigente.",
    linkBankDocument: "Vincular justificante del proveedor",
    inputVat: "Deducción del IVA soportado",
    taxIncludedCost: "IVA incluido en el coste",
    reverseCharge: "IVA a pagar por inversión del sujeto pasivo",

    markReceived: "Mark received",
    back: "Atrás",
    submit: "Mira a Bill.",
    billNumber: "Bill",
    supplier: "Proveedor",
    overdue: "Atrasados",
    billDate: "Fecha del proyecto",
    dueDate: "Sumas",
    paidAt: "Pagado",
    journalEntry: "Journal Entry",
    lineItems: "Temas de línea",
    description: "Descripción",
    qty: "Qty",
    unitPrice: "Precio unitario",
    tax: "Impuestos",
    total: "Total",
    subtotal: "Subtotal",
    approveBill: "Proyecto de ley",
    payBill: "Pago",
    addLine: "Añadir línea",
    accountingEvidence: "Asientos contables",
    approvalJournal: "Contabilización de la factura",
    settlementJournal: "Contabilización del pago",
    payments: "Pagos",
    reversePayment: "Revertir pago",
    paymentReversed: "revertido",
    applyAdvance: "Aplicar anticipo",
    voidBill: "Anular factura",
    approveConfirmTitle: "¿Aprobar este proyecto de ley?",
    approveConfirmDescription:
      "Esto promoverá el estado de la factura. Una vez aprobado, se publicará una entrada de la revista. Esto no puede ser deshecho.",
    approveConfirmProceed: "Sí, aprobar",
    approveConfirmCancel: "Cancelar",
    status: {
      draft: "Proyecto",
      received: "Recibidos",
      approved: "Aprobados",
      paid: "Pagado",
      disputed: "Controversias",
      voided: "Anulada",
    },
  },
};
