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
    emptyItems: "Elija al menos una factura.",
    duplicateBillInRequest:
      "La factura {{billId}} aparece más de una vez en este lote.",
    billNotFound: "No se encontró la factura {{billId}} en esta empresa.",
    billNotApproved:
      "La factura {{billNumber}} tiene estado {{status}} y debe estar APROBADA antes de incluirse en un lote de pagos.",
    mixedCurrencies:
      "Pague las facturas en {{first}} y {{other}} en remesas distintas.",
    billZeroOpenAmount:
      "La factura {{billNumber}} ya está pagada por completo.",
    amountExceedsOpen:
      "El importe solicitado {{requested}} para la factura {{billNumber}} supera su saldo pendiente de {{open}}.",
    billInActiveBatch:
      "La factura {{billNumber}} ya está en la remesa {{batchNumber}}.",
    missingDebtorIban:
      "No sabemos desde qué cuenta pagar. Indique aquí su IBAN o guárdelo una vez en los ajustes de pago.",
    invalidDebtorIban:
      "Su IBAN {{iban}} no es válido. Compruebe si hay un error.",
    invalidDebtorBic: "El BIC del ordenante {{bic}} no es válido.",
    missingCreditorIban:
      "Indique el IBAN del proveedor para la factura {{billNumber}}.",
    invalidCreditorIban:
      "El IBAN {{iban}} del proveedor en la factura {{billNumber}} no es válido. Compruebe si hay un error.",
    invalidCreditorBic:
      "El BIC del beneficiario {{bic}} para la factura {{billNumber}} no es válido.",
    selfApprovalForbidden:
      "Usted creó esta remesa, así que debe aprobarla otra persona de la empresa.",
    staleRevision:
      "Alguien ha cambiado la remesa mientras tanto (versión {{expected}}, ahora {{current}}). Vuelva a cargar la página.",
    invalidStatusTransition:
      "La acción {{action}} no está permitida mientras el estado del lote es {{status}}.",
    billChangedSincePrep:
      "La factura {{billNumber}} ya no es elegible (estado {{status}}, saldo pendiente {{open}}, importe del lote {{amount}}).",
    exportRequiresApproved:
      "El lote de pagos debe aprobarse antes de exportar (estado actual: {{status}}).",
    sepaRequiresEur:
      "El archivo bancario (SEPA) solo funciona en euros. Para {{currency}}, elija CSV o JSON.",
    invalidExecutionDate: "Elija el día en que el banco debe enviar el dinero.",
  },
  list: {
    title: "Remesas",
    titleShort: "Remesas",
    description:
      "Pague varias facturas de proveedores con un solo archivo bancario. Antes lo aprueba otra persona.",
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
        placeholder: "Todas las monedas",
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
      prepareBatch: "Nueva remesa",
      emptyTitle: "Aún no hay remesas",
      emptyMessage:
        "Elija las facturas aprobadas que quiere pagar y obtenga un archivo para su banco.",
      itemsCount: "{{count}} facturas",
      executionDate: "Se paga el {{date}}",
      pageInfo: "Página {{page}} de {{total}}",
      previous: "Anterior",
      next: "Siguiente",
      allCompanies: "Todas las empresas",
    },
  },
  create: {
    title: "Nueva remesa",
    titleShort: "Nueva remesa",
    description:
      "Elija las facturas que quiere pagar juntas. Otra persona aprueba la remesa antes de obtener el archivo bancario.",
    success: {
      title: "Remesa guardada",
      description:
        "Todavía no se ha pagado nada. Ahora debe aprobarla otra persona.",
    },
    fields: {
      companyId: {
        label: "Empresa",
        description:
          "Empresa que paga las facturas de proveedores seleccionadas",
      },
      requestedExecutionDate: {
        label: "Pagar el",
        description: "El día en que el banco debe enviar el dinero.",
        placeholder: "2026-12-10",
      },
      debtorName: {
        label: "Titular de la cuenta",
        description:
          "Titular de la cuenta (por defecto el perfil bancario de la empresa)",
        placeholder: "De los datos de su empresa",
      },
      debtorIban: {
        label: "Su IBAN",
        description:
          "IBAN de la cuenta bancaria pagadora (validado con Mod-97)",
        placeholder: "De los datos de su empresa",
      },
      debtorBic: {
        label: "Su BIC",
        description: "Código SWIFT/BIC opcional del banco pagador",
        placeholder: "De los datos de su empresa",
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
        description: "De momento solo para usted, sin pedir aprobación.",
      },
      dryRun: {
        label: "Solo comprobar, sin guardar",
        description: "Indica si todas las facturas y cuentas son correctas.",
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
      debtorSection: "Pagar desde otra cuenta",
      billsSection: "¿Qué facturas quiere pagar?",
      selectCompanyFirst: "Elija una empresa para ver sus facturas aprobadas.",
      noApprovedBills:
        "No hay facturas aprobadas por pagar. Apruebe primero una factura de proveedor.",
      selectBill: "Incluir",
      creditorIban: "IBAN del proveedor",
      creditorBic: "BIC del proveedor",
      remittanceInfo: "Concepto",
      amount: "Importe a pagar",
      summaryTitle: "Total",
      selectedCount: "Facturas",
      controlSum: "A pagar",
      currencyLabel: "Moneda del lote",
      submitButton: "Crear remesa",
      dryRunTitle: "Todo correcto",
      dryRunMessage:
        "Facturas: {{count}}, total {{total}}. Aún no se ha guardado nada. Cree la remesa abajo.",
      idempotentReplay:
        "Se devolvió el lote existente para esta clave de idempotencia.",
      viewBatch: "Abrir remesa",
      prepareAnother: "Preparar otro lote",
      billTotalLabel: "Total factura: {{amount}}",
      noGlMutationNotice:
        "Preparar un lote de pagos nunca modifica los saldos de facturas ni los asientos del libro mayor.",
      savedAccount: "Guardado con el proveedor",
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
        "Tú preparaste este lote. Otro administrador o propietario de la empresa debe revisarlo y aprobarlo antes de exportar.",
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
    title: "Aprobar o rechazar una remesa",
    titleShort: "Aprobar",
    description: "Debe aprobarla alguien distinto de quien creó la remesa.",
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
        label: "Versión",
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
      submitApprove: "Aprobar",
      submitReject: "Rechazar",
      submitCancel: "Cancelar remesa",
      makerCheckerNotice:
        "Antes de aprobar se comprueba de nuevo que cada factura siga pendiente y aprobada.",
      selfApprovalBlocked:
        "Usted creó esta remesa, así que debe aprobarla otra persona de la empresa.",
      batchSummary: "{{batchNumber}} · {{count}} facturas · {{total}}",
      viewBatch: "Volver al lote",
      exportNow: "Exportar archivo de pago",
    },
  },
  export: {
    title: "Exportar archivo de pago",
    titleShort: "Exportar archivo",
    description: "Obtenga el archivo que sube a su banca en línea.",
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
