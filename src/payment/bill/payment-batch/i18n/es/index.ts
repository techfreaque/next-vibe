import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pago",
    bill: "factura-proveedor",
    ap: "cuentas-por-pagar",
    paymentBatch: "lote-pagos",
    sepa: "sepa",
  },
  disclaimer:
    "Archivo de pago generado para carga manual en su banco. Verifique los IBAN y los importes en su portal bancario antes de autorizar la ejecución.",
  enums: {
    batchStatus: {
      DRAFT: "Borrador",
      PENDING_APPROVAL: "Pendiente de aprobación",
      APPROVED: "Aprobado",
      EXPORTED: "Exportado",
      CANCELLED: "Cancelado",
    },
    approvalAction: {
      approve: "Aprobar lote",
      reject: "Rechazar lote",
      cancel: "Cancelar lote",
    },
    exportFormat: {
      sepa_pain001: "SEPA pain.001.001.03 XML",
      csv: "Resumen de pagos CSV",
      json: "Resumen de pagos JSON",
    },
  },
  errors: {
    supplierIbanReviewRequired:
      "Cambió la cuenta de pago de la factura {{billNumber}}. Comprueba el IBAN del proveedor en Controles de auditoría antes de liberar el pago.",
    validation: {
      title: "Error de validación",
      description: "Revise los campos del lote de pagos e inténtelo de nuevo.",
    },
    unauthorized: {
      title: "Sesión no iniciada",
      description: "Inicie sesión para gestionar lotes de pagos.",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "No tiene permiso para esta acción en el lote de pagos.",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró el lote de pagos o la factura.",
    },
    conflict: {
      title: "Conflicto",
      description: "El estado del lote de pagos impide esta acción.",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudo procesar el lote de pagos. Inténtelo de nuevo.",
    },
    unknown: {
      title: "Error desconocido",
      description: "Se ha producido un error inesperado.",
    },
    network: {
      title: "Error de red",
      description: "Compruebe su conexión e inténtelo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tiene cambios sin guardar.",
    },
    emptyItems:
      "Seleccione al menos una factura aprobada para preparar un lote de pagos.",
    duplicateBillInRequest:
      "La factura {{billId}} aparece más de una vez en este lote.",
    billNotFound: "No se encontró la factura {{billId}} en esta empresa.",
    billNotApproved:
      "La factura {{billNumber}} tiene estado {{status}} y debe estar APROBADA antes de incluirse en un lote de pagos.",
    mixedCurrencies:
      "Todas las facturas de un lote de pagos deben compartir una única moneda (se encontraron {{first}} y {{other}}).",
    billZeroOpenAmount:
      "La factura {{billNumber}} no tiene saldo pendiente por pagar.",
    amountExceedsOpen:
      "El importe solicitado {{requested}} para la factura {{billNumber}} supera su saldo pendiente de {{open}}.",
    billInActiveBatch:
      "La factura {{billNumber}} ya está incluida en el lote de pagos activo {{batchNumber}}.",
    missingDebtorIban:
      "Indique un IBAN del ordenante o configure primero los datos bancarios de la empresa.",
    invalidDebtorIban:
      "El IBAN del ordenante {{iban}} no es válido (falló la comprobación ISO 13616 Mod-97).",
    invalidDebtorBic: "El BIC del ordenante {{bic}} no es válido.",
    missingCreditorIban:
      "Indique un IBAN del beneficiario para la factura {{billNumber}}.",
    invalidCreditorIban:
      "El IBAN del beneficiario {{iban}} para la factura {{billNumber}} no es válido (falló la comprobación ISO 13616 Mod-97).",
    invalidCreditorBic:
      "El BIC del beneficiario {{bic}} para la factura {{billNumber}} no es válido.",
    selfApprovalForbidden:
      "Infracción de segregación de funciones: el usuario que preparó este lote no puede aprobarlo ni rechazarlo. Otro administrador de la empresa debe revisarlo.",
    staleRevision:
      "Este lote de pagos fue modificado por otra solicitud (revisión esperada {{expected}}, revisión actual {{current}}). Recargue e inténtelo de nuevo.",
    invalidStatusTransition:
      "La acción {{action}} no está permitida mientras el estado del lote es {{status}}.",
    billChangedSincePrep:
      "La factura {{billNumber}} ya no es elegible (estado {{status}}, saldo pendiente {{open}}, importe del lote {{amount}}).",
    exportRequiresApproved:
      "El lote de pagos debe aprobarse antes de exportar (estado actual: {{status}}).",
    sepaRequiresEur:
      "La exportación SEPA pain.001.001.03 requiere moneda EUR (la moneda del lote es {{currency}}). Use la exportación CSV o JSON.",
    invalidExecutionDate:
      "Introduzca una fecha de ejecución solicitada válida (AAAA-MM-DD).",
  },
  list: {
    title: "Lotes de pagos",
    titleShort: "Lotes de pagos",
    description:
      "Prepare, apruebe y exporte lotes de pagos masivos a proveedores antes de cargarlos en el banco.",
    success: {
      title: "Lotes de pagos cargados",
      description: "Lotes de pagos recuperados correctamente.",
    },
    fields: {
      companyId: {
        label: "Empresa",
        description: "Filtrar lotes de pagos por empresa",
      },
      status: {
        label: "Estado",
        description: "Filtrar lotes de pagos por estado de aprobación",
        placeholder: "Todos los estados",
      },
      currency: {
        label: "Moneda",
        description: "Filtrar por código de moneda ISO de 3 letras",
        placeholder: "EUR",
      },
      page: {
        label: "Página",
        description: "Número de página",
      },
      pageSize: {
        label: "Tamaño de página",
        description: "Número de lotes por página",
      },
    },
    response: {
      totalCount: "Total de lotes",
      batches: "Lotes de pagos",
      batchNumber: "Número de lote",
      status: "Estado",
      currency: "Moneda",
      controlSum: "Suma de control",
      itemCount: "Partidas",
      requestedExecutionDate: "Fecha de ejecución",
      debtorIban: "IBAN del ordenante",
      revision: "Revisión",
      createdAt: "Creado",
    },
    widget: {
      allStatuses: "Todos",
      prepareBatch: "Preparar lote de pagos",
      emptyTitle: "Aún no hay lotes de pagos",
      emptyMessage:
        "Prepare un lote de pagos a partir de facturas de proveedores aprobadas para aprobarlo por doble control y exportar un archivo bancario.",
      itemsCount: "{{count}} facturas",
      executionDate: "Ejecución {{date}}",
      pageInfo: "Página {{page}} de {{total}}",
      previous: "Anterior",
      next: "Siguiente",
      allCompanies: "Todas las empresas",
    },
  },
  create: {
    title: "Preparar lote de pagos",
    titleShort: "Preparar lote",
    description:
      "Agrupe facturas de proveedores aprobadas de una sola moneda en un lote de pagos para aprobación por doble control.",
    success: {
      title: "Lote de pagos preparado",
      description:
        "Lote preparado para revisión. Los saldos de facturas y los asientos contables permanecen sin cambios.",
    },
    fields: {
      companyId: {
        label: "Empresa",
        description:
          "Empresa que paga las facturas de proveedores seleccionadas",
      },
      requestedExecutionDate: {
        label: "Fecha de ejecución solicitada",
        description: "Fecha objetivo de ejecución bancaria (AAAA-MM-DD)",
        placeholder: "2026-12-10",
      },
      debtorName: {
        label: "Nombre del ordenante",
        description:
          "Titular de la cuenta (por defecto el perfil bancario de la empresa)",
        placeholder: "Acme S.L.",
      },
      debtorIban: {
        label: "IBAN del ordenante",
        description:
          "IBAN de la cuenta bancaria pagadora (validado con Mod-97)",
        placeholder: "DE89370400440532013000",
      },
      debtorBic: {
        label: "BIC del ordenante",
        description: "Código SWIFT/BIC opcional del banco pagador",
        placeholder: "COBADEFFXXX",
      },
      billIds: {
        label: "IDs de facturas aprobadas",
        description:
          "Lista opcional de IDs de facturas aprobadas con datos bancarios guardados",
      },
      items: {
        label: "Instrucciones de pago",
        description:
          "Facturas aprobadas con IBAN del beneficiario, BIC opcional, importe y concepto",
      },
      idempotencyKey: {
        label: "Clave de idempotencia",
        description:
          "Clave única opcional para reintentar de forma segura la creación del lote",
        placeholder: "batch-2026-12-run-1",
      },
      saveAsDraft: {
        label: "Guardar como borrador",
        description:
          "Guardar en estado BORRADOR en lugar de enviarlo a aprobación",
      },
      dryRun: {
        label: "Simulación previa",
        description: "Validar todas las facturas e IBAN sin guardar un lote",
      },
    },
    response: {
      id: "ID del lote",
      batchNumber: "Número de lote",
      status: "Estado",
      currency: "Moneda",
      itemCount: "Partidas",
      controlSum: "Suma de control",
      revision: "Revisión",
      dryRun: "Simulación",
      idempotentReplay: "Lote existente devuelto",
    },
    widget: {
      back: "Volver",
      debtorSection: "Cuenta ordenante y fecha",
      billsSection: "Seleccionar facturas de proveedores aprobadas",
      selectCompanyFirst:
        "Seleccione primero una empresa para cargar las facturas aprobadas.",
      noApprovedBills:
        "No se encontraron facturas de proveedores aprobadas para esta empresa.",
      selectBill: "Incluir",
      creditorIban: "IBAN del beneficiario",
      creditorBic: "BIC del beneficiario (opcional)",
      remittanceInfo: "Concepto de pago",
      amount: "Importe a pagar",
      summaryTitle: "Resumen del lote",
      selectedCount: "Facturas seleccionadas",
      controlSum: "Suma de control",
      currencyLabel: "Moneda del lote",
      submitButton: "Preparar lote para aprobación",
      dryRunTitle: "Validación de simulación superada",
      dryRunMessage:
        "{{count}} facturas validadas por un total de {{total}}. No se guardó ningún lote.",
      idempotentReplay:
        "Se devolvió el lote existente para esta clave de idempotencia.",
      viewBatch: "Abrir lote de pagos",
      prepareAnother: "Preparar otro lote",
      billTotalLabel: "Total factura: {{amount}}",
      noGlMutationNotice:
        "Preparar un lote de pagos nunca modifica los saldos de facturas ni los asientos del libro mayor.",
    },
  },
  get: {
    title: "Detalles del lote de pagos",
    titleShort: "Detalles del lote",
    description:
      "Revise las instrucciones de pago, el estado de aprobación y el historial de exportación.",
    success: {
      title: "Lote de pagos cargado",
      description: "Detalles del lote de pagos recuperados.",
    },
    fields: {
      batchId: {
        label: "Lote de pagos",
        description: "Identificador del lote de pagos",
      },
    },
    response: {
      id: "ID del lote",
      batchNumber: "Número de lote",
      status: "Estado",
      currency: "Moneda",
      debtorName: "Nombre del ordenante",
      debtorIban: "IBAN del ordenante",
      debtorBic: "BIC del ordenante",
      requestedExecutionDate: "Fecha de ejecución",
      itemCount: "Partidas",
      controlSum: "Suma de control",
      revision: "Revisión",
      exportSha256: "SHA-256 de exportación",
    },
    widget: {
      back: "Volver",
      submit: "Cargar lote",
      reviewAndApprove: "Revisar y aprobar",
      exportFile: "Exportar archivo de pago",
      selfApprovalNoticeTitle: "Separación preparador-aprobador activa",
      selfApprovalNoticeBody:
        "Usted preparó este lote. Otro administrador o propietario de la empresa debe revisarlo y aprobarlo antes de exportar.",
      metricTotal: "Suma de control",
      metricItems: "Instrucciones",
      metricExecutionDate: "Fecha de ejecución",
      metricRevision: "Revisión",
      detailsSection: "Detalles del lote y auditoría",
      company: "Empresa",
      debtorName: "Nombre del ordenante",
      debtorIban: "IBAN del ordenante",
      debtorBic: "BIC del ordenante",
      preparedBy: "Preparado por (maker)",
      approvedBy: "Revisado por (checker)",
      approvedAt: "Revisado el",
      approvalNote: "Nota de revisión",
      exportedBy: "Exportado por",
      exportedAt: "Exportado el",
      exportSha256: "SHA-256 de exportación",
      itemsSection: "Instrucciones de pago",
      supplier: "Proveedor",
      billNumber: "Número de factura",
      creditorIban: "IBAN del beneficiario",
      creditorBic: "BIC del beneficiario",
      remittanceInfo: "Concepto",
      endToEndId: "ID End-to-End",
      amount: "Importe",
      openAtPrep: "Pendiente al preparar",
      notYetApproved: "Pendiente de aprobación",
      notYetExported: "Aún no exportado",
    },
  },
  approve: {
    title: "Revisar lote de pagos",
    titleShort: "Aprobar lote",
    description:
      "Aprobación por doble control para un lote preparado. Requiere un administrador diferente al preparador.",
    success: {
      title: "Lote de pagos actualizado",
      description: "Decisión de aprobación registrada.",
    },
    fields: {
      batchId: {
        label: "Lote de pagos",
        description: "Identificador del lote de pagos",
      },
      action: {
        label: "Decisión",
        description: "Aprobar, rechazar o cancelar este lote de pagos",
      },
      expectedRevision: {
        label: "Revisión esperada",
        description: "Número de revisión para control de concurrencia",
      },
      note: {
        label: "Nota de revisión",
        description: "Nota opcional que explica la aprobación o el rechazo",
        placeholder: "IBAN de proveedores e importes verificados",
      },
    },
    response: {
      id: "ID del lote",
      batchNumber: "Número de lote",
      status: "Estado",
      revision: "Revisión",
      approvedByUserId: "Aprobado por",
      approvedAt: "Aprobado el",
      approvalNote: "Nota de revisión",
    },
    widget: {
      back: "Volver",
      submitApprove: "Aprobar lote de pagos",
      submitReject: "Rechazar lote de pagos",
      submitCancel: "Cancelar lote de pagos",
      makerCheckerNotice:
        "La aprobación vuelve a verificar que cada factura sigue aprobada con saldo pendiente suficiente y registra su usuario como aprobador.",
      selfApprovalBlocked:
        "Usted preparó este lote. Las reglas de doble control impiden la autoaprobación; solicite a otro administrador de la empresa que lo revise.",
      batchSummary: "{{batchNumber}} · {{count}} facturas · {{total}}",
      viewBatch: "Volver al lote",
      exportNow: "Exportar archivo de pago",
    },
  },
  export: {
    title: "Exportar archivo de pago",
    titleShort: "Exportar archivo",
    description:
      "Genere un XML ISO 20022 SEPA pain.001.001.03 (EUR) o un archivo estructurado CSV/JSON para un lote aprobado.",
    success: {
      title: "Archivo de pago generado",
      description: "Archivo de instrucciones generado y huella registrada.",
    },
    fields: {
      batchId: {
        label: "Lote de pagos",
        description: "Identificador del lote de pagos aprobado",
      },
      format: {
        label: "Formato de exportación",
        description:
          "XML SEPA pain.001.001.03 para lotes en EUR, o resumen CSV/JSON para cualquier moneda",
      },
    },
    response: {
      batchId: "ID del lote",
      batchNumber: "Número de lote",
      status: "Estado",
      format: "Formato",
      fileName: "Nombre de archivo",
      mimeType: "Tipo MIME",
      currency: "Moneda",
      itemCount: "Partidas",
      controlSum: "Suma de control",
      sha256: "Huella SHA-256",
      content: "Contenido del archivo",
      disclaimer: "Aviso de carga bancaria",
      exportedAt: "Exportado el",
    },
    widget: {
      back: "Volver",
      generateButton: "Generar archivo de pago",
      downloadButton: "Descargar {{fileName}}",
      copyButton: "Copiar contenido",
      copiedButton: "Copiado",
      copyFailedButton: "Error al copiar",
      previewButton: "Previsualizar archivo generado",
      sha256Label: "Huella SHA-256",
      fileNameLabel: "Nombre de archivo",
      formatLabel: "Formato",
      disclaimerTitle: "Se requiere carga manual en el banco",
      nonEurNotice:
        "Los lotes en monedas distintas de EUR se exportan como resúmenes estructurados CSV o JSON.",
      viewBatch: "Volver al lote",
    },
  },
};
