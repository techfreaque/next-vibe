import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  remind: {
    names: "Avisados",
    success: "Recordatorio",
    already: "Hoy ya se ha enviado un recordatorio.",
    sent: "Recordatorio enviado a: {{names}}",
    description:
      "Quienes pueden aprobar la remesa reciben un aviso en la aplicación, como máximo una vez al día.",
    titleShort: "Recordar",
    title: "Recordar la aprobación",
  },
  tags: {
    payment: "pago",
    bill: "factura-proveedor",
    ap: "cuentas-por-pagar",
    paymentBatch: "lote-pagos",
    sepa: "sepa",
  },
  disclaimer:
    "Sube el archivo en tu banca online. Antes de confirmar, revisa allí los IBAN y los importes.",
  enums: {
    batchStatus: {
      DRAFT: "Borrador",
      PENDING_APPROVAL: "Pendiente de aprobación",
      APPROVED: "Aprobado",
      EXPORTED: "Exportado",
      CANCELLED: "Cancelado",
    },
    approvalAction: {
      approve: "Aprobar",
      reject: "Rechazar",
      cancel: "Cancelar remesa",
    },
    exportFormat: {
      sepa_pain001: "Archivo bancario para transferencias (SEPA XML)",
      csv: "Resumen de pagos CSV",
      json: "Resumen de pagos JSON",
    },
  },
  errors: {
    supplierIbanReviewRequired:
      "Cambió la cuenta de pago de la factura {{billNumber}}. Comprueba el IBAN del proveedor en Controles de auditoría antes de liberar el pago.",
    validation: {
      title: "Error de validación",
      description: "Revisa los datos de la remesa y vuelve a intentarlo.",
    },
    unauthorized: {
      title: "Sesión no iniciada",
      description: "Inicia sesión para gestionar remesas de pago.",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "No tienes permiso para hacer esto en la remesa de pagos.",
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
      description:
        "No se pudo procesar la remesa de pagos. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error desconocido",
      description: "Se ha producido un error inesperado.",
    },
    network: {
      title: "Error de red",
      description: "Revisa tu conexión y vuelve a intentarlo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tiene cambios sin guardar.",
    },
    emptyItems: "Elige al menos una factura.",
    nothingToPay:
      "No hay facturas aprobadas en {{currency}} previstas hasta el {{date}}.",
    duplicateBillInRequest:
      "La factura {{billId}} aparece más de una vez en este lote.",
    billNotFound: "No se encontró la factura {{billId}} en esta empresa.",
    billNotApproved:
      "La factura {{billNumber}} tiene estado {{status}} y debe estar APROBADA antes de incluirse en un lote de pagos.",
    mixedCurrencies:
      "Paga las facturas en {{first}} y {{other}} en remesas distintas.",
    billZeroOpenAmount:
      "La factura {{billNumber}} ya está pagada por completo.",
    amountExceedsOpen:
      "El importe solicitado {{requested}} para la factura {{billNumber}} supera su saldo pendiente de {{open}}.",
    billInActiveBatch:
      "La factura {{billNumber}} ya está en la remesa {{batchNumber}}.",
    missingDebtorIban:
      "Falta la cuenta desde la que se hará el pago. Guarda tu IBAN en la empresa, en «Ajustes de pago».",
    invalidDebtorIban:
      "Tu IBAN {{iban}} no es válido. Comprueba que lo has escrito bien.",
    invalidDebtorBic: "El BIC del ordenante {{bic}} no es válido.",
    missingCreditorIban:
      "Introduce el IBAN del proveedor para la factura {{billNumber}}.",
    invalidCreditorIban:
      "El IBAN {{iban}} del proveedor en la factura {{billNumber}} no es válido. Comprueba que lo has escrito bien.",
    invalidCreditorBic:
      "El BIC del beneficiario {{bic}} para la factura {{billNumber}} no es válido.",
    selfApprovalForbidden:
      "Has creado esta remesa. Tiene que aprobarla otra persona de la empresa.",
    staleRevision:
      "Alguien ha modificado la remesa (versión {{expected}}, ahora {{current}}). Recarga la página.",
    invalidStatusTransition:
      "La acción {{action}} no está permitida mientras el estado del lote es {{status}}.",
    billChangedSincePrep:
      "La factura {{billNumber}} ya no es elegible (estado {{status}}, saldo pendiente {{open}}, importe del lote {{amount}}).",
    exportRequiresApproved:
      "El lote de pagos debe aprobarse antes de exportar (estado actual: {{status}}).",
    sepaRequiresEur:
      "El archivo bancario (SEPA) solo admite euros. Para {{currency}}, elige CSV o JSON.",
    invalidExecutionDate:
      "Elige el día en que el banco debe hacer la transferencia.",
  },
  list: {
    title: "Remesas",
    titleShort: "Remesas",
    description:
      "Paga varias facturas de proveedores con un solo archivo para el banco. Otra persona tiene que aprobar la remesa primero.",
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
      suppliers: "Proveedores",
      totalCount: "Total de lotes",
      batches: "Lotes de pagos",
      batchNumber: "Remesa",
      status: "Estado",
      currency: "Moneda",
      controlSum: "Total",
      itemCount: "Facturas",
      requestedExecutionDate: "Se paga el",
      debtorIban: "Desde la cuenta",
      revision: "Revisión",
      createdAt: "Creado",
    },
    widget: {
      prepareBatch: "Nueva remesa",
      emptyTitle: "Aún no hay remesas",
      emptyMessage:
        "Elige las facturas aprobadas que quieres pagar y descarga un archivo para tu banco.",
      itemsCount: "Facturas: {{count}}",
      executionDate: "Se paga el {{date}}",
    },
  },
  create: {
    title: "Nueva remesa",
    titleShort: "Nueva remesa",
    description:
      "Elige las facturas que quieres pagar juntas. Otra persona debe aprobar la remesa antes de que puedas descargar el archivo bancario.",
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
        placeholder: "De los datos de tu empresa",
      },
      debtorIban: {
        label: "Su IBAN",
        description: "IBAN de la cuenta de la que sale el dinero",
        placeholder: "De los datos de tu empresa",
      },
      debtorBic: {
        label: "Su BIC",
        description: "Código SWIFT/BIC opcional del banco pagador",
        placeholder: "De los datos de tu empresa",
      },
      selectedBillIds: {
        description:
          "Solo estas facturas, sea cual sea su fecha de pago. Vacío incluye todo lo previsto hasta la fecha elegida.",
      },
      billIds: {
        label: "IDs de facturas aprobadas",
        description:
          "Lista opcional de IDs de facturas aprobadas con datos bancarios guardados",
      },
      paymentCurrency: {
        label: "Moneda",
        description: "Una remesa por moneda. Vacío es la moneda de la empresa.",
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
        description: "Guárdala para ti por ahora, sin pedir aprobación.",
      },
      dryRun: {
        label: "Solo comprobar, sin guardar",
        description: "Indica si todas las facturas y cuentas son correctas.",
      },
    },
    response: {
      skipped: "Fuera de la remesa",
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
      nextPayable:
        "Hoy no toca pagar nada. La próxima factura está prevista para el {{date}}, por eso ya aparece ese día.",
      summary: "Facturas: {{count}} · {{amount}}",
      accountsMissing:
        "A estas facturas les falta la cuenta bancaria. Marca una y escribe el IBAN.",
      payNext: "Pagar en su lugar la siguiente el {{date}}",
      plannedLater: "Previstas para más adelante: {{count}}",
      enterAccount:
        "{{supplier}} no tiene una cuenta bancaria guardada. Escribe aquí el IBAN para esta remesa o guárdalo en el proveedor.",
      bankDetails: "Datos bancarios y concepto",
      moreOptions:
        "Pagar desde otra cuenta, guardar como borrador o solo comprobar",
      noOpenBills: "No tienes facturas de proveedores pendientes.",
      back: "Volver",
      billsSection: "¿Qué facturas quieres pagar?",
      selectCompanyFirst:
        "Elige una empresa para ver las facturas que tiene aprobadas.",
      noDueDate: "Sin fecha de vencimiento registrada",
      assignedRun: "Ya incluida en el lote de pagos {{batchNumber}}",
      creditorIban: "IBAN del proveedor",
      creditorBic: "BIC del proveedor",
      remittanceInfo: "Concepto",
      submitButton: "Crear remesa",
      dryRunTitle: "Todo correcto",
      dryRunMessage:
        "Facturas: {{count}}, total {{total}}. Aún no se ha guardado nada. Cree la remesa abajo.",
      idempotentReplay:
        "Se devolvió el lote existente para esta clave de idempotencia.",
      viewBatch: "Abrir remesa",
      savedAccount: "Guardado con el proveedor",
      missingAccount: "Falta, escríbelo aquí",
    },
  },
  get: {
    title: "Remesa",
    titleShort: "Remesa",
    description:
      "Qué facturas se pagan juntas, desde qué cuenta y quién lo aprobó.",
    success: {
      title: "Remesa cargada",
      description: "Remesa cargada",
    },
    fields: {
      batchId: {
        label: "Remesa",
        description: "La remesa en cuestión.",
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
      giveAccess: "Dar acceso",
      soleApproverBody:
        "Nadie más en la empresa es propietario o administrador. Si quieres que otra persona revise los pagos, da acceso a alguien de tu equipo.",
      soleApproverTitle: "Esta remesa la apruebas tú",
      approvers: "Pueden aprobar: {{names}}.",
      currentOpenAmount: "Saldo pendiente actual",
      balanceComparison:
        "Pendiente al preparar: {{before}} · Pendiente ahora: {{now}}",
      balanceWarning: "Esta remesa paga de más",
      balanceDifference:
        "{{bills}}: la remesa incluye {{saved}}, pero solo quedan {{open}} por pagar. Sobran {{difference}}. Cancela la remesa y créala de nuevo con los importes pendientes.",
      createAgain: "Crear de nuevo con lo pendiente",
      exportFormatHint: "Formato del archivo: {{format}}.",
      sepaExportExplanation:
        "Importa este archivo en tu banca en línea para cargar varias transferencias a la vez.",
      exportAfterApproval:
        "Puedes exportar el archivo después de la aprobación.",
      back: "Volver",
      submit: "Mostrar",
      reviewAndApprove: "Revisar y aprobar",
      exportFile: "Obtener el archivo para el banco",
      selfApprovalNoticeTitle: "Otra persona tiene que aprobarla",
      selfApprovalNoticeBody:
        "Has creado esta remesa. Otra persona la revisa y después obtienes el archivo para el banco.",
      metricTotal: "Total",
      metricExecutionDate: "Pagar el",
      metricRevision: "Versión",
      detailsSection: "Pago",
      debtorName: "Titular de la cuenta",
      debtorIban: "Cuenta de cargo",
      debtorBic: "BIC",
      preparedBy: "Creada por",
      approvedBy: "Aprobada por",
      approvalNote: "Nota",
      exportedBy: "Archivo para el banco creado por",
      exportSha256: "Suma de control del archivo",
      itemsSection: "Facturas de esta remesa",
      supplier: "Proveedor",
      billNumber: "Factura",
      creditorIban: "Cuenta del proveedor",
      creditorBic: "BIC del beneficiario",
      remittanceInfo: "Concepto",
      endToEndId: "ID End-to-End",
      amount: "Importe",
      openAtPrep: "Pendiente al preparar",
    },
  },
  approve: {
    title: "Aprobar o rechazar una remesa",
    titleShort: "Aprobar",
    description: "Debe aprobarla alguien distinto de quien creó la remesa.",
    success: {
      title: "Decisión guardada",
      description: "Decisión guardada",
    },
    fields: {
      batchId: {
        label: "Remesa",
        description: "La remesa en cuestión.",
      },
      action: {
        label: "Decisión",
        description:
          "Al rechazar o cancelar, las facturas quedan libres para otra remesa.",
      },
      expectedRevision: {
        label: "Versión",
        description:
          "La versión que has visto. Si alguien cambió la remesa después, no se aprueba nada.",
      },
      note: {
        label: "Nota",
        description: "Opcional. Se guarda con la remesa.",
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
      selfApprovalAllowed:
        "Nadie más en la empresa puede aprobar, así que apruebas tu propia remesa. Revisa otra vez los importes y las cuentas.",
      cancelledBody:
        "No se ha pagado nada. Las facturas están libres para una remesa nueva.",
      cancelled: "La remesa {{batchNumber}} está cancelada",
      cancelReasonExample: "Los importes ya no son correctos",
      cancelReason: "Motivo de la cancelación",
      cancelFreesBody:
        "No se paga nada. Después puedes incluir las facturas en una remesa nueva.",
      cancelFrees: "Estas facturas vuelven a quedar libres",
      keepRun: "Mantener la remesa",
      back: "Volver",
      submitApprove: "Aprobar",
      submitReject: "Rechazar",
      submitCancel: "Cancelar remesa",
      makerCheckerNotice:
        "Antes de aprobar se comprueba de nuevo que cada factura siga pendiente y aprobada.",
      whoCanApprove: "¿Quién puede aprobar?",
      selfApprovalBlocked:
        "Has creado esta remesa. Tiene que aprobarla otra persona de la empresa.",
      batchSummary: "{{batchNumber}} · Facturas: {{count}} · {{total}}",
      viewBatch: "Volver a la remesa",
      exportNow: "Obtener el archivo para el banco",
    },
  },
  export: {
    title: "Obtener el archivo para el banco",
    titleShort: "Obtener el archivo para el banco",
    description: "Obtenga el archivo que sube a su banca en línea.",
    success: {
      title: "El archivo está listo",
      description:
        "Sube el archivo en tu banca online. Antes de confirmar, revisa allí los IBAN y los importes.",
    },
    fields: {
      batchId: {
        label: "Remesa",
        description: "La remesa en cuestión.",
      },
      format: {
        label: "Tipo de archivo",
        description:
          "Para pagos en euros los bancos aceptan SEPA XML. CSV y JSON sirven para cualquier moneda.",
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
      itemCount: "Facturas",
      controlSum: "Total",
      sha256: "Huella SHA-256",
      content: "Contenido del archivo",
      disclaimer: "Aviso de carga bancaria",
      exportedAt: "Exportado el",
    },
    widget: {
      back: "Volver",
      generateButton: "Crear el archivo",
      downloadButton: "Descargar {{fileName}}",
      copyButton: "Copiar contenido",
      copiedButton: "Copiado",
      copyFailedButton: "Error al copiar",
      previewButton: "Ver el contenido del archivo",
      sha256Label: "Suma de control del archivo",
      fileNameLabel: "Nombre de archivo",
      formatLabel: "Formato",
      disclaimerTitle: "Todavía no se ha pagado nada",
      nonEurNotice: "SEPA XML solo sirve para remesas en euros.",
      viewBatch: "Volver a la remesa",
    },
  },
};
