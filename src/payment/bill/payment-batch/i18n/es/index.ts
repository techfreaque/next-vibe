import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  remind: {
    names: "Avisados",
    success: "Recordatorio",
    already: "Hoy ya se ha enviado un recordatorio.",
    sent: "Recordatorio enviado a: {{names}}",
    description:
      "Quienes pueden aprobar la remesa reciben un aviso en la aplicación, como máximo una vez al día.",
    titleShort: "Recordar en la app",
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
      EXPORTED: "Archivo para el banco creado",
      CANCELLED: "Cancelada",
      PAID: "Pagada",
    },
    approvalAction: {
      approve: "Aprobar",
      reject: "Devolver",
      cancel: "Cancelar remesa",
      submit: "Enviar a aprobación",
      update: "Actualizar la remesa",
      paid: "Marcar como pagada",
    },
    exportFormat: {
      sepa_pain001: "Archivo bancario para transferencias (SEPA XML)",
      csv: "Resumen de pagos CSV",
      json: "Resumen de pagos JSON",
    },
  },
  errors: {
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
    mixedCurrencies:
      "Paga las facturas en {{first}} y {{other}} en remesas distintas.",
    missingDebtorIban:
      "Falta la cuenta desde la que se hará el pago. Guarda tu IBAN en la empresa, en «Ajustes de pago».",
    invalidDebtorIban:
      "Tu IBAN {{iban}} no es válido. Comprueba que lo has escrito bien.",
    invalidDebtorBic: "El BIC del ordenante {{bic}} no es válido.",
    invalidCreditorIban:
      "El IBAN {{iban}} del proveedor en la factura {{billNumber}} no es válido. Comprueba que lo has escrito bien.",
    invalidCreditorBic:
      "El BIC del beneficiario {{bic}} para la factura {{billNumber}} no es válido.",
    selfApprovalForbidden:
      "Has creado esta remesa. Tiene que aprobarla otra persona de la empresa.",
    staleRevision:
      "Alguien ha cambiado esta remesa mientras tanto. Recarga la página y revísala de nuevo.",
    invalidStatusTransition: "No es posible en este estado: {{status}}.",
    exportRequiresApproved:
      "El archivo para el banco se obtiene tras la aprobación. Estado actual: {{status}}.",
    sepaRequiresEur:
      "El archivo bancario (SEPA) solo admite euros. Para {{currency}}, elige CSV o JSON.",
    invalidExecutionDate:
      "Elige el día en que el banco debe hacer la transferencia.",
    solveFirst: "Resuelve esto primero. {{bills}}",
    nothingLeft:
      "Ya no se puede pagar ninguna de estas facturas. Cancela la remesa.",
    paidInFuture:
      "Ese día aún no ha llegado. Elige el día en que pagó el banco.",
    notBooked:
      "No se pudo marcar como pagada {{bill}}: {{reason}} Las facturas anteriores ya constan. Pulsa otra vez para seguir.",
  },
  list: {
    title: "Remesas",
    titleShort: "Remesas",
    description:
      "Paga varias facturas de proveedores con un solo fichero bancario. Antes lo aprueba una segunda persona. Si trabajas solo, lo apruebas tú.",
    success: {
      title: "Lotes de pagos cargados",
      description: "Lotes de pagos recuperados correctamente.",
    },
    fields: {
      billIds: {
        label: "Facturas",
        description: "Solo remesas que van a pagar una de estas facturas",
      },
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
    search: {
      label: "Buscar",
      placeholder: "Proveedor, factura o número de remesa",
      description:
        "Encuentra remesas por proveedor, número de factura o número de remesa.",
    },
  },
  create: {
    title: "Nueva remesa",
    titleShort: "Nueva remesa",
    description:
      "Elige las facturas que quieres pagar juntas. Una segunda persona aprueba la remesa. Si trabajas solo, la apruebas tú. Después descargas el fichero bancario.",
    success: {
      title: "Remesa guardada",
      description:
        "Aún no se ha pagado nada. La remesa muestra el siguiente paso.",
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
      batchId: {
        label: "Cambiar esta remesa",
        description:
          "Cambia una remesa existente en lugar de crear otra. Si estaba aprobada, habrá que aprobarla de nuevo.",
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
      alsoPayable: "También puedes pagar: {{count}}",
      moreOptions: "Pagar desde otra cuenta",
      noOpenBills: "No tienes facturas de proveedores pendientes.",
      back: "Volver",
      billsSection: "¿Qué facturas quieres pagar?",
      selectCompanyFirst:
        "Elige una empresa para ver las facturas que tiene aprobadas.",
      noDueDate: "Sin fecha de vencimiento registrada",
      remittanceInfo: "Concepto",
      submitButton: "Enviar a aprobación",
      dryRunTitle: "Todo está bien. Aún no se ha guardado nada.",
      dryRunMessage: "Facturas: {{count}}, total {{total}}.",
      idempotentReplay:
        "Se devolvió el lote existente para esta clave de idempotencia.",
      viewBatch: "Abrir remesa",
      saveDraft: "Guardar borrador",
      checkOnly: "Solo comprobar",
      editTitle: "Cambiar la remesa",
      solveFirst: "Resolver antes: {{count}}",
      solveFirstHint:
        "En cuanto lo resuelvas, estas facturas pueden entrar en la remesa.",
      inRun: "Ya en una remesa: {{count}}",
      purpose: "Cambiar concepto",
      tickedInRun: "Ya en otra remesa, por eso no en esta: {{count}}",
      tickedUnknown:
        "Facturas marcadas que no se pueden pagar aquí: {{count}}. Están pagadas, sin aprobar o son de otra empresa.",
      tickedNone: "De tus facturas marcadas no queda ninguna para esta remesa.",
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
      discount: "Descuento",
      discountUntil: "Descuento hasta",
      discountNote:
        "{{amount}} de descuento aplicado, válido hasta el {{date}}",
      balanceComparison:
        "Pendiente al preparar: {{before}} · Pendiente ahora: {{now}}",
      createAgain: "Crear de nuevo con lo pendiente",
      exportFormatHint: "Formato del archivo: {{format}}.",
      back: "Volver",
      submit: "Mostrar",
      reviewAndApprove: "Revisar y aprobar",
      exportFile: "Obtener el archivo para el banco",
      selfApprovalNoticeTitle: "Otra persona tiene que aprobarla",
      selfApprovalNoticeBody:
        "Has creado esta remesa. Otra persona la revisa y después obtienes el archivo para el banco.",
      metricTotal: "Total",
      metricExecutionDate: "Pagar el",
      detailsSection: "Pago",
      debtorName: "Titular de la cuenta",
      debtorIban: "Cuenta de cargo",
      debtorBic: "BIC",
      preparedBy: "Creada por",
      approvedBy: "Aprobada por",
      approvalNote: "Nota",
      exportedBy: "Archivo para el banco creado por",
      itemsSection: "Facturas de esta remesa",
      supplier: "Proveedor",
      billNumber: "Factura",
      creditorIban: "Cuenta del proveedor",
      creditorBic: "BIC del beneficiario",
      remittanceInfo: "Concepto",
      endToEndId: "ID End-to-End",
      amount: "Importe",
      openAtPrep: "Pendiente al preparar",
      edit: "Editar",
      cancel: "Cancelar remesa",
      problemsTitle: "Resuelve esto primero",
      problemsBody: "Mientras algo no cuadre, no sale dinero con esta remesa.",
      updateHint:
        "Al actualizar se toman las cuentas y los importes de hoy. Las facturas pagadas salen de la remesa.",
      draftTitle: "Es un borrador",
      draftBody: "Aún no se ha pedido a nadie que la apruebe.",
      returnedTitle: "{{name}} ha devuelto la remesa",
      returnedBody: "Cambia lo necesario y envíala de nuevo.",
      approveTitle: "Esta remesa espera tu aprobación",
      approveBody: "Compara importes y cuentas con las facturas.",
      waitingTitle: "Espera aprobación",
      approvedTitle: "Aprobada. Ahora obtén el archivo para el banco",
      approvedBody:
        "Se sube en la banca online. El dinero solo sale cuando confirmas allí.",
      exportedTitle: "Sube el archivo a tu banco",
      exportedBody:
        "Cuando el banco haya pagado, márcala aquí como pagada. Si concilias los movimientos del banco, pasa a «Pagada» sola.",
      paidTitle: "Todas las facturas de esta remesa están pagadas",
      cancelledTitle: "Esta remesa está cancelada",
      cancelledBody: "Sus facturas quedan libres para otra remesa.",
      fileAgain: "Obtener el archivo otra vez",
      returnedBy: "Devuelta por",
      paidOn: "Pagado el",
      paidTitleOn:
        "Desde el {{date}} están pagadas todas las facturas de esta remesa",
      draftSoleBody:
        "Solo tú puedes aprobar aquí, así que das los dos pasos: pedir la aprobación y después revisar y aprobar.",
      cancelledSettled:
        "Todas sus facturas se saldaron de otra forma. No queda nada por pagar.",
    },
  },
  approve: {
    title: "Revisar y aprobar",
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
          "Al devolverla vuelve a ser un borrador. Al cancelarla se liberan las facturas.",
      },
      expectedRevision: {
        label: "Versión",
        description:
          "La versión que has visto. Si alguien cambió la remesa después, no se aprueba nada.",
      },
      note: {
        label: "Nota",
        description: "Opcional. Se guarda con la remesa.",
        placeholder: "Qué has revisado o qué hay que cambiar",
      },
      paidOn: {
        label: "Pagada el",
        description: "El día en que el banco envió el dinero.",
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
      submitReject: "Devolver",
      submitCancel: "Cancelar remesa",
      makerCheckerNotice:
        "Antes de aprobar se comprueba de nuevo que cada factura siga pendiente y aprobada.",
      whoCanApprove: "¿Quién puede aprobar?",
      selfApprovalBlocked:
        "Has creado esta remesa. Tiene que aprobarla otra persona de la empresa.",
      batchSummary: "{{batchNumber}} · Facturas: {{count}} · {{total}}",
      viewBatch: "Volver a la remesa",
      exportNow: "Obtener el archivo para el banco",
      paidBody:
        "Cada factura de esta remesa se registra como pagada desde tu cuenta.",
      cancelExported:
        "Cancela solo si nunca subiste el archivo. Si el banco ya lo tiene, el dinero saldrá igualmente.",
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
  payDay: {
    over: "El {{day}} ya ha pasado. El banco paga hoy como muy pronto.",
    moved: "El {{day}} ya ha pasado, por eso ahora pone hoy.",
    short: "El día ya pasó",
  },
  fileAgain: {
    title: "Este archivo ya se creó antes",
    body: "Si el banco ya tiene el archivo, no lo subas otra vez. Pagaría dos veces.",
  },
  inRun: {
    open: "Esta factura está en la remesa {{batchNumber}}. Para pagarla de otra forma, sácala primero de la remesa.",
    atBank:
      "El fichero bancario de la remesa {{batchNumber}} con esta factura ya está creado. Registra la remesa como pagada. Si nunca subiste el fichero al banco, cancela antes la remesa.",
    label: "En la remesa {{batchNumber}}",
    lowers:
      "Esta factura está en la remesa {{batchNumber}}. Cuando se contabilice, la remesa paga solo lo que quede pendiente. Si no queda nada, la factura sale de la remesa.",
    approveAgain:
      "La remesa ya está aprobada. Como cambia su importe, alguien tiene que aprobarla otra vez.",
    creditAtBank:
      "El fichero bancario de la remesa {{batchNumber}} ya paga esta factura entera. El abono no lo cambia: queda libre para otra factura de este proveedor o una devolución.",
    bank: "Esta factura también está en la remesa {{batchNumber}}, que ningún banco tiene todavía. El extracto muestra que ese dinero ya salió. Al guardar, la remesa paga solo lo que quede pendiente. Si no queda nada, la factura sale de la remesa.",
    bankPaid:
      "La remesa {{batchNumber}} paga esta factura y su fichero bancario ya está creado. Esta línea es ese pago.",
    add: "Añadir a una remesa",
  },
  problems: {
    otherRun: "Ya está en la remesa {{batchNumber}}.",
    paid: "Ya está pagada.",
    alreadyPaid: "Según el recibo, ya está pagada.",
    held: "En espera.",
    notApproved: "La factura aún no está aprobada.",
    noAccount: "Falta la cuenta bancaria.",
    invalidAccount: "El IBAN no es válido.",
    ownAccount: "Esta es tu propia cuenta.",
    sharedAccount: "Misma cuenta que {{names}}.",
    newAccount: "El proveedor tiene ahora otra cuenta.",
    unsavedAccount: "Esta cuenta no está guardada en el proveedor.",
    unreviewedAccount: "La cuenta ha cambiado y nadie la ha revisado.",
    discountOver:
      "El descuento de {{discount}} terminó el {{until}}. Actualiza la remesa para pagar el importe completo.",
    tooMuch: "Paga {{tooMuch}} de más. Pendiente: {{open}}.",
    bankClosed:
      "El {{day}} los bancos no trabajan. El dinero sale el {{payBy}}.",
    late: "Vence el {{due}}, pero la remesa paga el {{day}}.",
    overdue: "Venció el {{due}}. El dinero sale como muy pronto el {{day}}.",
    discountMissed:
      "El descuento de {{discount}} vale hasta el {{until}}. Con este día de pago lo pierdes.",
    discountLost:
      "El descuento de {{discount}} valía hasta el {{until}}. Ahora toca pagar el importe completo.",
    discountUnused:
      "Paga el importe completo, aunque hasta el {{until}} aún tienes {{discount}} de descuento.",
    partOnly: "Paga {{amount}} de {{open}}. El resto queda pendiente.",
    duplicate:
      "Se parece a la factura {{otherBill}}. Compáralas para no pagar dos veces.",
    sharedConfirmed:
      "Misma cuenta que {{names}}. {{confirmedBy}} lo confirmó el {{confirmedOn}}.",
    sharedConfirmedUnknown:
      "Misma cuenta que {{names}}. Está confirmado, pero no consta por quién.",
    warnings: "Échale un vistazo",
    lookAt: "Échale un vistazo: {{count}}",
    lookAtNote:
      "Puedes guardar la remesa igualmente. Aún no se ha guardado nada.",
    leftOut:
      "Facturas vencidas fuera de esta remesa: {{count}}. Arriba pone qué les falta.",
    accepted: "Confirmado por {{name}} el {{day}}.",
    acceptedNow: "Anotado con tu nombre.",
    solve: {
      accept: "Está bien así",
      day: "Cambiar el día",
      payOn: "Pagar el {{day}}",
      edit: "Cambiar el pago",
      otherBill: "Abrir la otra factura",
      addAccount: "Añadir cuenta",
      account: "Revisar cuenta",
      audit: "Revisar el cambio",
      bill: "Abrir factura",
      run: "Abrir la remesa",
      schedule: "Cambiar el pago",
      update: "Actualizar la remesa",
    },
  },
};
