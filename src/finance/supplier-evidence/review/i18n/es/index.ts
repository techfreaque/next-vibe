import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  UBL_XML: "Archivo de factura electrónica",
  EMAIL_ATTACHMENT: "Adjunto de correo",
  PDF_UPLOAD: "Carga de PDF",
  PHOTO_UPLOAD: "Carga de foto",
  MANUAL_INTAKE: "Introducido a mano",

  PENDING_REVIEW: "Por revisar",
  NEEDS_CLARIFICATION: "Pregunta abierta",
  APPROVED_TO_DRAFT: "Factura creada",
  REJECTED: "Rechazado",

  INVOICE: "Factura",
  CREDIT_NOTE: "Nota de crédito",
  RECEIPT: "Recibo",

  approve_to_draft: "Aprobar a factura borrador",
  reject: "Rechazar documento",
  save_corrections: "Guardar correcciones",

  tags: {
    finance: "Finanzas",
    suppliers: "Proveedores",
    review: "Revisión de documentos",
    ubl: "Factura UBL",
  },

  provenance: {
    ubl_xml: "UBL XML",
    vendor_directory_match: "Directorio de proveedores",
    manual_correction: "Corrección manual",
    extracted_unverified: "Extracción sin verificar",
    missing: "Falta",
  },

  reasons: {
    missing_supplier_name: "Falta el nombre del proveedor",
    missing_document_number: "Falta el número de documento",
    missing_issue_date: "Falta la fecha de emisión",
    missing_total_amount: "Falta el importe total",
    missing_currency: "Falta la moneda",
    missing_lines: "Faltan las líneas de detalle",
    line_sum_mismatch: "La suma de líneas no coincide con el subtotal",
    tax_total_mismatch: "Subtotal + impuestos no coincide con el total",
    payable_total_mismatch: "Desajuste en el importe a pagar",
    tax_subtotal_mismatch: "Desajuste en subtotales de impuestos",
    line_price_mismatch: "Desajuste entre cantidad × precio unitario",
    buyer_vat_mismatch: "El NIF/IVA del comprador no coincide con la empresa",
    unresolved_supplier: "Proveedor no encontrado en el directorio",
    possible_duplicate: "Posible factura duplicada detectada",
    low_extraction_confidence: "Baja confianza de extracción",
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
    ublXml: "Carga XML UBL 2.1",
    ublXmlPlaceholder:
      "Pegue XML UBL 2.1 Invoice o CreditNote o suba un archivo .xml...",
    supplierName: "Nombre del proveedor",
    supplierVatNumber: "NIF/IVA del proveedor",
    supplierRegistrationNumber: "Número de registro del proveedor",
    supplierIban: "IBAN del proveedor",
    matchedVendorId: "Proveedor coincidente",
    documentNumber: "Número de documento",
    issueDate: "Fecha de emisión",
    dueDate: "Fecha de vencimiento",
    currency: "Moneda",
    subtotal: "Subtotal (neto)",
    taxAmount: "Importe de impuestos",
    totalAmount: "Importe total (bruto)",
    extractedLines: "Líneas (JSON)",
    rawConfidenceHints: "Indicadores de confianza (JSON)",
    forceDuplicate: "Permitir entrada duplicada",
    reviewId: "Elemento de revisión",
    action: "Acción de revisión",
    expectedRevision: "Revisión esperada",
    correctionReason: "Motivo de corrección",
    resolutionNote: "Nota de resolución",
    search: "Buscar",
    limit: "Límite",
  },

  list: {
    page: "Página",
    title: "Documentos de proveedores por revisar",
    titleShort: "Por revisar",
    anyStatus: "Cualquier estado",
    anyChannel: "Cualquier origen",
    searchPlaceholder: "Proveedor, número, archivo o importe",
    description:
      "Facturas y tickets de proveedores que necesitan un vistazo antes de convertirse en factura.",
    intakeAction: "Añadir documento",
    reviewAction: "Revisar",
    openBill: "Abrir borrador de factura",
    refresh: "Aplicar filtros",
    selectCompany: "Elija una empresa para ver sus documentos por revisar.",
    emptyTitle: "Nada por revisar",
    emptyDescription:
      "Aquí llegan los documentos nuevos de proveedores. Revíselos y conviértalos en factura con un clic.",
    loading: "Cargando bandeja de revisión...",
    confidenceLabel: "Confianza: {{percent}}%",
    duplicateAlert: "Posible duplicado de {{count}} factura(s) existente(s)",
    revisionLabel: "Rev {{revision}}",
    sha256Label: "SHA-256: {{digest}}",
    stats: {
      pending: "Por revisar",
      clarification: "Pregunta abierta",
      approved: "Factura creada",
      rejected: "Rechazados",
    },
    success: {
      title: "Bandeja cargada",
      description: "Elementos de revisión cargados.",
    },
  },

  intake: {
    title: "Añadir un documento de proveedor",
    titleShort: "Añadir documento",
    description:
      "Incorpore una factura electrónica UBL 2.1 XML o un documento extraído incierto a la bandeja de revisión contable.",
    uploadXml: "Subir archivo UBL .xml",
    uploadReady: "Cargado {{filename}} ({{bytes}} bytes)",
    submit: "Enviar a revisión",
    submitting: "Analizando documento...",
    back: "Volver a la bandeja",
    openReview: "Abrir revisión",
    reusedNotice:
      "Documento idéntico (mismo SHA-256) ya en cola. Se devuelve el elemento existente.",
    success: {
      title: "Documento enviado a revisión",
      description: "Documento analizado, puntuado y añadido a la bandeja.",
    },
  },

  resolve: {
    title: "Revisar y resolver documento de proveedor",
    titleShort: "Resolver revisión",
    description:
      "Inspeccione confianza por campo, procedencia, alertas e XML original antes de guardar correcciones, rechazar o aprobar a borrador.",
    back: "Volver a la bandeja",
    fieldConfidenceSection: "Confianza y procedencia por campo",
    uncertaintySection: "Alertas de incertidumbre",
    duplicateSection: "Posibles duplicados",
    originalPayloadSection: "Documento original",
    linesSection: "Líneas extraídas",
    correctionsSection: "Historial de correcciones",
    editFieldsSection: "Verificar o corregir campos",
    approveButton: "Aprobar a factura borrador",
    saveCorrectionsButton: "Guardar correcciones",
    rejectButton: "Rechazar documento",
    openCreatedBill: "Abrir borrador de factura",
    noLines: "No se extrajeron líneas.",
    noCorrections: "Aún no se han registrado correcciones.",
    alreadyResolved: "Este elemento ya fue resuelto ({{status}}).",
    draftCreatedBanner:
      "Factura borrador creada (nunca se contabiliza automáticamente en el libro mayor).",
    rejectedBanner:
      "Documento rechazado. No se creó ninguna factura ni asiento contable.",
    correctionsSavedBanner: "Correcciones guardadas (revisión {{revision}}).",
    success: {
      title: "Revisión actualizada",
      description: "La decisión de revisión ha sido registrada.",
    },
  },

  errors: {
    validation: {
      title: "Error de validación",
      description: "Revise los campos enviados e inténtelo de nuevo.",
    },
    network: {
      title: "Error de red",
      description: "No se pudo conectar con el servidor.",
    },
    unauthorized: {
      title: "Autenticación requerida",
      description: "Inicie sesión para continuar.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "No tiene permiso para acceder a la bandeja de revisión de esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró el elemento de revisión solicitado.",
    },
    server: {
      title: "Error del servidor",
      description: "Ocurrió un error inesperado al procesar la revisión.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Algo salió mal.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tiene cambios sin guardar en esta revisión.",
    },
    conflict: {
      title: "Conflicto",
      description:
        "El elemento fue modificado de forma concurrente o ya fue resuelto.",
    },
    invalidXml: "XML UBL no válido o inseguro: {{detail}}",
    missingPayload:
      "Proporcione un XML UBL o campos estructurados del documento.",
    missingResolutionNote:
      "Se requiere una nota de resolución al rechazar un documento.",
    missingApprovalFields:
      "Se requieren proveedor, fecha de emisión, moneda y al menos una línea válida o un total positivo para aprobar a borrador.",
    invalidCurrency: "Código de moneda no admitido: {{currency}}",
    revisionMismatch:
      "El elemento fue actualizado (revisión esperada {{expected}}, actual {{current}}). Recargue e inténtelo de nuevo.",
    alreadyResolved:
      "Este elemento de revisión ya fue finalizado y no puede modificarse.",
  },
};
