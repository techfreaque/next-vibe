import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Posición",
    section: "Apartado",
    unit: "Unidad",
  },
  category: "Pagos",
  tags: { payment: "pago", invoice: "factura" },
  get: {
    title: "Ver factura",
    titleShort: "Ver factura",
    description: "Vista pública de factura mediante un enlace seguro",
    form: {
      title: "Factura",
      description: "Consulta los detalles de tu factura",
    },
    response: {
      id: "ID de factura",
      invoiceNumber: "Número de factura",
      currency: "Moneda",
      status: "Estado",
      amount: "Importe",
      dueDate: "Fecha de vencimiento",
      notes: "Notas",
      createdAt: "Fecha de emisión",
      companyName: "Empresa",
      companyEmail: "Correo de la empresa",
      paymentUrl: "Enlace de pago en línea",
      bankIban: "IBAN",
      bankBic: "BIC",
      qrKind: "Estándar QR de pago",
      qrSvg: "Código QR de pago",
      lineId: "ID de línea",
      lineDescription: "Descripción",
      productId: "Producto",
      quantity: "Cantidad",
      unitPrice: "Precio unitario",
      taxRate: "Tipo impositivo",
      taxAmount: "Impuestos",
      lineTotal: "Total",
      sortOrder: "Orden",
      lineCreatedAt: "Creado",
      lineUpdatedAt: "Actualizado",
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      validation: {
        title: "Enlace no válido",
        description: "El enlace de la factura no es válido o está mal formado",
      },
      server: {
        title: "Error del servidor",
        description: "Error interno del servidor",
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
        title: "Acceso denegado",
        description: "Enlace de factura no válido o caducado",
      },
      notFound: {
        title: "No encontrado",
        description: "Factura no encontrada",
      },
      conflict: {
        title: "Conflicto",
        description: "Conflicto de estado de la factura",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin guardar",
      },
    },
    success: { title: "Factura", description: "Detalles de tu factura" },
  },
  invoiceId: { label: "ID de factura", description: "La factura a consultar" },
  token: {
    label: "Token de acceso",
    description: "Token de acceso seguro incluido en el correo de tu factura",
  },
  widget: {
    submit: "Ver factura",
    payOnline: "Pagar en línea",
    noLongerValid: "Esta factura ya no es válida",
    noLongerValidHint:
      "El emisor la anuló. No la pagues. ¿Tienes dudas? Contacta con la empresa que la envió.",
    bankTransfer: "Transferencia bancaria",
    scanToPay: "Escanea con tu aplicación bancaria",
    epcQr: "SEPA GiroCode (EPC)",
    payBySquareQr: "PAY by square",
  },
};
