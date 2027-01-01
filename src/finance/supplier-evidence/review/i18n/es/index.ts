import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  UBL_XML: "Archivo de factura electrónica",
  EMAIL_ATTACHMENT: "Adjunto de correo",
  PDF_UPLOAD: "Carga de PDF",
  PHOTO_UPLOAD: "Carga de foto",
  MANUAL_INTAKE: "Introducido a mano",

  PENDING_REVIEW: "Por revisar",
  NEEDS_CLARIFICATION: "Pendiente de aclaración",
  APPROVED_TO_DRAFT: "Factura creada",
  REJECTED: "Rechazado",

  INVOICE: "Factura",
  CREDIT_NOTE: "Nota de crédito",
  RECEIPT: "Recibo",

  approve_to_draft: "Crear borrador de factura de proveedor",
  reject: "Rechazar",
  save_corrections: "Guardar cambios",

  tags: {
    finance: "Finanzas",
    suppliers: "Proveedores",
    review: "Revisión de documentos",
    ubl: "Factura UBL",
  },

  provenance: {
    ubl_xml: "De la factura electrónica",
    vendor_directory_match: "De tus contactos",
    manual_correction: "Corregido a mano",
    extracted_unverified: "Leído automáticamente",
    missing: "Falta",
  },

  reasons: {
    missing_supplier_name: "Falta el nombre del proveedor",
    missing_document_number: "Falta el número de documento",
    missing_issue_date: "Falta la fecha de emisión",
    missing_total_amount: "Falta el importe total",
    missing_currency: "Falta la moneda",
    missing_lines: "Faltan las líneas de detalle",
    line_sum_mismatch: "Las líneas no suman el importe neto",
    tax_total_mismatch: "Neto más IVA no da el total",
    payable_total_mismatch: "El importe a pagar no es el total",
    tax_subtotal_mismatch: "Los importes de IVA no cuadran",
    line_price_mismatch: "Cantidad × precio no coincide con la línea",
    buyer_vat_mismatch: "El NIF-IVA del documento no es el tuyo",
    unresolved_supplier: "El proveedor aún no está en tus contactos",
    possible_duplicate: "Puede que ya esté en tus facturas",
    low_extraction_confidence: "Algunos campos no se leían bien",
    invalid_date: "Fecha de documento no válida",
    invalid_amount: "Importe monetario no válido",
  },

  fields: {
    companyId: "Empresa",
    status: "Estado",
    sourceChannel: "Recibido por",
    documentType: "Tipo de documento",
    sourceFilename: "Nombre de archivo",
    sourceMimeType: "Tipo MIME",
    ublXml: "Contenido del archivo XML",
    ublXmlPlaceholder: "Pega aquí el XML",
    supplierName: "Nombre del proveedor",
    supplierVatNumber: "NIF/IVA del proveedor",
    supplierRegistrationNumber: "Número de registro del proveedor",
    supplierIban: "IBAN del proveedor",
    matchedVendorId: "Proveedor coincidente",
    documentNumber: "Número de documento",
    issueDate: "Fecha de emisión",
    dueDate: "Fecha de vencimiento",
    currency: "Moneda",
    subtotal: "Importe neto",
    taxAmount: "IVA",
    totalAmount: "Total",
    extractedLines: "Líneas",
    rawConfidenceHints: "Fiabilidad de cada campo",
    forceDuplicate: "Añadirlo aunque ya esté aquí",
    reviewId: "Documento",
    action: "Decisión",
    expectedRevision: "Versión",
    correctionReason: "Motivo del cambio",
    resolutionNote: "Nota",
    search: "Buscar",
    limit: "Límite",
    problems: "Qué revisar",
    datePlaceholder: "2026-12-31",
    lineDescription: "Artículo",
    quantity: "Cantidad",
    unitPrice: "Precio unitario",
  },

  list: {
    page: "Página",
    title: "Documentos de proveedores por revisar",
    titleShort: "Por revisar",
    anyStatus: "Cualquier estado",
    anyChannel: "Cualquier origen",
    searchPlaceholder: "Proveedor, número, archivo o importe",
    description:
      "Revisa las facturas y los recibos de proveedores antes de registrarlos en compras.",
    emptyTitle: "Nada por revisar",
    emptyDescription:
      "Aquí llegan los documentos nuevos de proveedores. Revísalos y crea la factura de proveedor con un clic.",
    success: {
      title: "Documentos cargados",
      description: "Ya puedes revisar los documentos de proveedores.",
    },
  },

  intake: {
    fromMail: "Del adjunto del correo",
    title: "Añadir una factura electrónica",
    titleShort: "Añadir factura electrónica",
    description:
      "Elige la factura electrónica que te envió tu proveedor. La revisas antes de que pase a ser una factura a pagar.",
    chooseFile: "Elegir factura electrónica",
    replaceFile: "Elegir otro archivo",
    fileHint:
      "XML (XRechnung, Peppol) o PDF ZUGFeRD. También puedes arrastrarlo aquí.",
    more: "¿No tienes archivo? Escribe los datos",
    submit: "Leer documento",
    submitting: "Leyendo el documento...",
    back: "Volver a la lista",
    openReview: "Revisar ahora",
    reusedNotice: "Ya habías añadido este archivo. Aquí está.",
    success: {
      title: "Documento añadido",
      description: "Revísalo ahora o más tarde en «Por revisar».",
    },
  },

  resolve: {
    documentTitle: "Documento de proveedor",
    documentTitleShort: "Documento",
    documentDescription:
      "Una factura o un recibo de un proveedor, tal como lo leímos.",
    title: "Revisar documento",
    titleShort: "Revisar",
    description:
      "Corrige lo que esté mal y conviértelo en un borrador de factura.",
    back: "Volver a la lista",
    problems: "Revisa esto",
    duplicate: "Puede que ya tengas esta factura.",
    openDuplicate: "Abrir la otra factura",
    creditNoteTitle: "Es un abono, no una factura por pagar.",
    creditNoteHint:
      "Regístralo como abono y después recházalo aquí con una nota breve.",
    recordCreditNote: "Registrar abono",
    linesSection: "Líneas",
    noLines:
      "No se leyeron líneas. La factura tendrá una sola línea con el total.",
    more: "Más sobre el proveedor",
    noteHint: "Obligatoria si rechazas.",
    approveButton: "Crear borrador de factura de proveedor",
    saveCorrectionsButton: "Guardar cambios",
    rejectButton: "Rechazar",
    openCreatedBill: "Abrir factura de proveedor",
    draftCreatedBanner:
      "El borrador está listo. No se contabiliza nada hasta que lo apruebes.",
    rejectedBanner: "Rechazado. No se creó ninguna factura.",
    correctionsSavedBanner: "Cambios guardados.",
    fieldConfidenceSection: "Cómo se leyó",
    confidenceLabel: "Fiabilidad de la lectura: {{percent}} %",
    originalPayloadSection: "Archivo original",
    correctionsSection: "Cambios",
    success: {
      title: "Listo",
      description: "El documento está al día.",
    },
  },

  errors: {
    validation: {
      title: "Error de validación",
      description: "Revisa los campos enviados e inténtalo de nuevo.",
    },
    network: {
      title: "Error de red",
      description: "No se pudo conectar con el servidor.",
    },
    unauthorized: {
      title: "Autenticación requerida",
      description: "Inicia sesión para continuar.",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "No puedes ver los documentos de esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "Este documento ya no existe.",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudo procesar el documento. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Algo salió mal.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar en esta revisión.",
    },
    conflict: {
      title: "Conflicto",
      description:
        "Alguien cambió este documento mientras tanto. Vuelve a abrirlo.",
    },
    invalidXml:
      "Este archivo no es una factura electrónica legible. Pide a tu proveedor que la envíe de nuevo. ({{detail}})",
    unreadableFile:
      "No se puede leer este archivo. Elige un XML o un PDF de hasta 2 MB.",
    noInvoiceData:
      "Este archivo no lleva datos de factura electrónica, solo imagen o texto. Pide a tu proveedor una XRechnung o ZUGFeRD, o añádelo en las facturas de proveedores.",
    missingPayload: "Elige un archivo o escribe los datos.",
    missingResolutionNote: "Escribe en pocas palabras por qué lo rechazas.",
    missingApprovalFields:
      "Para crear la factura faltan datos: proveedor, fecha de emisión, moneda y un total mayor que cero.",
    invalidCurrency: "No admitimos la moneda {{currency}}.",
    revisionMismatch:
      "Alguien cambió este documento mientras tanto. Vuelve a abrirlo.",
    alreadyResolved: "Este documento ya está terminado.",
  },
};
