import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Subir factura de proveedor",
  titleShort: "Subir factura en PDF",
  description:
    "Sube la factura en PDF de un proveedor. Se lee, se guarda como borrador y se enlaza con el pago bancario que la saldó.",
  tags: {
    finance: "finanzas",
    suppliers: "proveedores",
  },
  success: {
    title: "Factura leída",
    description: "Revisa los campos y el pago que encaja.",
  },
  fields: {
    companyId: {
      label: "Empresa",
      description: "La empresa que recibió la factura.",
    },
    vendorId: {
      label: "Proveedor",
      description: "El proveedor que emitió la factura.",
    },
    file: {
      label: "Factura en PDF",
      description: "La factura del proveedor en PDF, hasta 2 MB.",
    },
    filename: {
      label: "Nombre del archivo",
      description: "Nombre con el que se guarda el original.",
    },
    debitAccountId: {
      label: "Contabilizar en",
      description:
        "Cuenta de gasto de esta factura o, para recargas, la cuenta de saldo prepagado. Vacío usa la cuenta del remitente de correo del proveedor.",
    },
    dryRun: {
      label: "Solo leer, sin guardar",
      description:
        "Muestra lo leído y el pago que encaja sin guardar la factura.",
    },
    reference: {
      label: "Número de factura",
      description: "Corrígelo si se leyó mal.",
    },
    date: {
      label: "Fecha de factura",
      description: "La fecha impresa en la factura.",
    },
    currency: {
      label: "Moneda",
      description: "Moneda de la factura.",
    },
    grossAmount: {
      label: "Total con impuestos",
      description:
        "Importe facturado con impuestos, con punto decimal, p. ej. 121.00.",
    },
    taxAmount: {
      label: "Impuesto",
      description: "Impuesto indicado en la factura. 0 si no figura.",
    },
    bankDraftBillId: {
      label: "Pago ya contabilizado",
      description:
        "Una factura creada desde el pago bancario que aún espera este documento.",
    },
  },
  response: {
    extracted: "Leído del PDF",
    outcome: "Resultado",
    issue: "Problema de lectura",
    missing: "Falta",
    billId: "Factura",
    archivedOriginalId: "Original guardado",
    bankMatches: "Pagos bancarios que encajan",
  },
  enums: {
    outcome: {
      preview: "Vista previa",
      created: "Borrador guardado",
      linked: "Enlazada con el pago",
      existing: "Ya registrada",
      needsFields: "Faltan datos",
    },
    issue: {
      missingFields: "No se pudo leer todo. Completa el resto.",
      conflictingDocuments:
        "El PDF tiene importes contradictorios o varios documentos.",
      unreadable: "El archivo no es un PDF legible.",
      incomplete: "El PDF tiene más de cinco páginas. Revisa los importes.",
    },
    missing: {
      reference: "Número de factura",
      date: "Fecha de factura",
      currency: "Moneda",
      grossAmount: "Total",
      taxAmount: "Impuesto",
      debitAccountId: "Cuenta",
    },
    matchKind: {
      exact: "Mismo importe",
      fx: "Mismo importe tras el cambio de moneda",
      bankDraft: "Contabilizado desde el banco, espera esta factura",
    },
  },
  widget: {
    submitPreview: "Leer factura",
    submitSave: "Guardar borrador",
    noMatches:
      "Aún no hay un pago bancario abierto de este proveedor que encaje en importe y fecha.",
    openBill: "Abrir factura",
    openBankLine: "Conciliar pago",
    daysAfter: "{{days}} días después de la factura",
    daysBefore: "{{days}} días antes de la factura",
    sameDay: "El mismo día de la factura",
    back: "Volver",
    missingHint: "Completa los campos que faltan y vuelve a leer.",
    readTitle: "Qué dice la factura",
    paymentTitle: "Pago bancario",
  },
  errors: {
    validation: {
      title: "Revisa la factura",
      description: "Falta algún campo o no es válido.",
    },
    network: {
      title: "Problema de conexión",
      description: "No se pudo contactar con el servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para subir facturas de proveedores.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "Necesitas gestionar los documentos de esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description:
        "El proveedor, la cuenta o la factura no existe en esta empresa.",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudo procesar la factura. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Algo salió mal. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta tus cambios primero.",
    },
    conflict: {
      title: "Choca con una factura",
      description:
        "Ya hay una factura con este número e importes distintos, o un pago bancario la espera. Elige ese pago.",
    },
    notPdf: "Sube la factura en PDF.",
    tooLarge: "El PDF supera los 2 MB.",
    vendorNotFound: "Este proveedor no existe o pertenece a otra empresa.",
    accountUnusable:
      "Elige una cuenta de gasto activa o, para recargas, una cuenta de saldo prepagado.",
  },
  billDescription: "Factura de proveedor subida en PDF",
};
