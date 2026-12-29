import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pago",
    offsetting: "compensacion",
    ar: "cuentas-por-cobrar",
    ap: "cuentas-por-pagar",
    netting: "compensacion-bilateral",
  },
  disclaimer:
    "Es un borrador. Antes de enviarlo, pide a tu asesor legal o fiscal que revise las condiciones y las firmas.",
  letter: {
    invoicesFrom: "Facturas de {{name}}",
    between: "Entre",
  },
  enums: {
    offsetStatus: {
      DRAFT: "Borrador",
      POSTED: "Contabilizada",
      REVERSED: "Deshecha",
    },
    offsetSide: {
      RECEIVABLE: "Por cobrar (AR)",
      PAYABLE: "Por pagar (AP)",
    },
    postAction: {
      POST: "Contabilizar",
      REVERSE: "Deshacer",
    },
  },
  errors: {
    validation: {
      title: "Error de validación",
      description: "Revisa los datos de la compensación y vuelve a intentarlo.",
    },
    unauthorized: {
      title: "Sin sesión iniciada",
      description:
        "Inicia sesión para gestionar las compensaciones de facturas.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "No tienes permiso para gestionar las compensaciones de esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró la compensación o el documento solicitado.",
    },
    conflict: {
      title: "Conflicto",
      description: "La compensación no puede procesarse en su estado actual.",
    },
    network: {
      title: "Error de red",
      description: "No se pudo conectar con el servidor. Inténtalo de nuevo.",
    },
    server: {
      title: "Error del servidor",
      description: "Ocurrió un error inesperado al procesar la compensación.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Ocurrió un error inesperado.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta tus cambios antes de salir.",
    },
    unbalancedAllocations:
      "Los importes de ambas partes deben coincidir y ser mayores que cero. Ajusta los importes o usa los sugeridos.",
    emptyAllocations:
      "Indica un importe en al menos una factura de cada parte.",
    duplicateDocument:
      "Cada documento solo puede aparecer una vez por compensación.",
    invalidAllocationAmount:
      "Cada importe asignado debe ser un entero positivo en céntimos.",
    mixedCurrency:
      "Todos los documentos deben tener la misma moneda que la compensación.",
    overAllocation:
      "El importe supera lo que queda pendiente en {{documentNumber}}.",
    invalidCurrency: "La moneda debe ser un código ISO de 3 letras mayúsculas.",
    invalidDate: "La fecha debe tener el formato válido AAAA-MM-DD.",
    invalidReversalDate:
      "La fecha de reversión debe ser igual o posterior a la fecha de compensación.",
    documentUnavailable:
      "Uno o más documentos seleccionados ya no están abiertos.",
    controlAccountMissing:
      "Se requieren cuentas de control AR y AP activas para esta empresa.",
    controlAccountInvalid:
      "La cuenta de control AR o AP seleccionada no es válida.",
    periodClosed:
      "No existe un periodo contable abierto para la fecha solicitada.",
    idempotencyConflict:
      "Esta clave de idempotencia ya fue utilizada en otra compensación.",
    alreadyPosted: "Esta compensación ya ha sido contabilizada.",
    alreadyReversed: "Esta compensación ya ha sido revertida.",
    notPosted: "Solo se pueden revertir compensaciones contabilizadas.",
    settlementPostingFailed:
      "No se pudieron contabilizar los asientos de compensación.",
    settlementReversalFailed:
      "No se pudieron revertir los asientos de compensación.",
    bankMatchedSettlement:
      "Un asiento de liquidación está conciliado con un extracto bancario y no puede revertirse.",
  },
  list: {
    title: "Compensar facturas de clientes y proveedores",
    titleShort: "Compensación",
    description:
      "Si un cliente también es tu proveedor, compensa las facturas pendientes de ambas partes y paga solo la diferencia.",
    success: {
      title: "Compensaciones cargadas",
      description:
        "Consulta las empresas con facturas que puedes compensar y las compensaciones registradas.",
    },
    fields: {
      search: {
        label: "Buscar",
        description: "Número de compensación, empresa o NIF.",
        placeholder: "Número, empresa o NIF",
      },
      companyId: {
        label: "Empresa",
        description: "Empresa para consultar contrapartes y compensaciones.",
      },
      status: {
        label: "Estado",
        description: "Filtrar compensaciones por estado.",
        placeholder: "Todos los estados",
      },
      currency: {
        label: "Moneda",
        description: "Filtro opcional de moneda ISO de 3 letras.",
        placeholder: "Todas las monedas",
      },
      page: {
        label: "Página",
        description: "Número de página de resultados.",
      },
      pageSize: {
        label: "Tamaño de página",
        description: "Número de compensaciones por página.",
      },
    },
    response: {
      totalCount: "Total compensaciones",
      selectedCompanyName: "Empresa",
      offsetNumber: "Número",
      counterpartyName: "Contraparte",
      counterpartyTaxId: "NIF / IVA",
      currency: "Moneda",
      offsetDate: "Fecha",
      totalOffsetFormatted: "Importe",
      status: "Estado",
      notes: "Notas",
      postedAt: "Contabilizada el",
      reversedAt: "Deshecha el",
      createdAt: "Creado el",
      documentNumber: "Documento",
      side: "Corresponde a",
      allocatedFormatted: "Compensado",
      openBeforeCents: "Abierto antes (céntimos)",
      openBeforeFormatted: "Pendiente antes",
      receivableOpenCents: "AR abierto (céntimos)",
      payableOpenCents: "AP abierto (céntimos)",
      maxOffsettableCents: "Máx. compensable (céntimos)",
    },
    widget: {
      createOffset: "Nueva compensación",
      eligibleHeading: "Facturas pendientes por ambas partes",
      eligibleSubtitle:
        "Tus facturas pendientes de cobro y las de la otra empresa pendientes de pago, en la misma moneda.",
      noEligibleTitle: "Nada que compensar",
      noEligibleMessage:
        "Aquí aparecen las empresas que tienen facturas pendientes de pagarte y a las que tú también debes en la misma moneda.",
      openReceivables: "Lo que te deben",
      openPayables: "Lo que debes",
      createFromCounterparty: "Compensar",
      emptyTitle: "Aún no hay compensaciones",
      emptyMessage:
        "Si una empresa te debe dinero y tú también le debes, aquí puedes compensar ambos importes.",
      postAction: "Contabilizar",
      reverseAction: "Deshacer",
      downloadNotice: "Descargar carta",
      noticeTitle: "Borrador de la carta a la otra empresa",
    },
  },
  record: {
    title: "Compensación",
    description:
      "Consulta las facturas que cubre esta compensación y la carta para la otra empresa.",
    loaded: "Compensación cargada",
    documents: "Facturas",
    copyLetter: "Copiar carta",
    letterCopied: "Carta copiada",
    copyFailed: "No se pudo copiar",
  },
  create: {
    title: "Nueva compensación",
    titleShort: "Nueva compensación",
    description:
      "Elige qué facturas quieres compensar entre sí. Hasta que confirmes el borrador, no se contabiliza nada.",
    success: {
      title: "Borrador guardado",
      description: "Borrador equilibrado guardado y listo para contabilizar.",
    },
    fields: {
      companyId: {
        label: "Empresa",
        description: "Empresa que crea la compensación.",
      },
      counterpartyName: {
        label: "Nombre en la carta",
        description: "Razón social de la contraparte.",
        placeholder: "Danube Partner S.L.",
      },
      counterpartyTaxId: {
        label: "Su NIF/IVA",
        description: "Identificador fiscal opcional.",
        placeholder: "ESB12345678",
      },
      currency: {
        label: "Moneda",
        description: "Código ISO de 3 letras compartido por los documentos.",
        placeholder: "EUR",
      },
      offsetDate: {
        label: "Fecha",
        description: "La compensación se contabiliza este día.",
        placeholder: "2026-12-07",
      },
      arAccountId: {
        label: "Cuenta de control AR",
        description: "ID opcional de la cuenta por cobrar.",
      },
      apAccountId: {
        label: "Cuenta de control AP",
        description: "ID opcional de la cuenta por pagar.",
      },
      writtenNoticeReference: {
        label: "Número de acuerdo o carta",
        description: "Referencia opcional de contrato o acuerdo.",
        placeholder: "NET-2026-01",
      },
      notes: {
        label: "Notas",
        description: "Nota contable interna opcional.",
        placeholder: "Compensación bilateral según acuerdo",
      },
      idempotencyKey: {
        label: "Clave de idempotencia",
        description: "Clave única opcional para evitar duplicados.",
        placeholder: "offset-2026-12-07-a",
      },
      receivableAllocations: {
        label: "Asignaciones por cobrar (AR)",
        description: "Facturas de clientes abiertas e importes en céntimos.",
      },
      payableAllocations: {
        label: "Asignaciones por pagar (AP)",
        description:
          "Facturas de proveedores aprobadas e importes en céntimos.",
      },
    },
    response: {
      id: "ID compensación",
      offsetNumber: "Número de compensación",
      status: "Estado",
      totalOffsetCents: "Total compensado (céntimos)",
      totalOffsetFormatted: "Total compensado",
      idempotentReplay: "Repetición idempotente",
    },
    widget: {
      back: "Volver",
      selectCandidate: "¿Con qué empresa quieres compensar facturas?",
      selectCandidateHint:
        "Elige la otra empresa para cargar sus facturas pendientes de cobro y de pago.",
      receivablesSection: "Lo que te deben",
      payablesSection: "Lo que debes",
      openLabel: "Pendiente: {{amount}}",
      allocateLabel: "Importe a compensar",
      arTotalLabel: "De las facturas que emitiste",
      apTotalLabel: "De las facturas que recibiste",
      differenceLabel: "Diferencia",
      balancedBadge: "Ambas partes coinciden",
      unbalancedBadge: "Ambas partes deben ser iguales",
      autoBalance: "Sugerir importes",
      submitDraft: "Guardar borrador",
      postNow: "Contabilizar ahora",
      backToList: "Ver todas las compensaciones",
      noOpenDocs:
        "Elige una empresa con facturas pendientes de cobro y de pago.",
      more: "Carta y notas",
    },
  },
  post: {
    title: "Contabilizar o deshacer una compensación",
    titleShort: "Contabilizar o deshacer",
    description:
      "Al contabilizar, los importes elegidos quedan pagados en ambas partes. Al deshacer, vuelven a quedar pendientes.",
    success: {
      title: "Listo",
      description:
        "Los asientos y los saldos pendientes se han actualizado en la misma operación.",
    },
    fields: {
      offsetId: {
        label: "Compensación",
        description: "ID de la compensación a procesar.",
      },
      action: {
        label: "¿Qué quieres hacer?",
        description: "POST para contabilizar o REVERSE para revertir.",
      },
      idempotencyKey: {
        label: "Clave de idempotencia",
        description: "Clave opcional para reintentos seguros.",
        placeholder: "post-offset-001",
      },
      reversalDate: {
        label: "Deshacer con fecha",
        description: "Vacío: el día de la compensación.",
        placeholder: "Día de la compensación",
      },
      reversalReason: {
        label: "Motivo",
        description: "Nota opcional registrada en la reversión.",
        placeholder: "p. ej. factura equivocada",
      },
    },
    response: {
      id: "ID compensación",
      offsetNumber: "Número de compensación",
      status: "Estado",
      totalOffsetCents: "Total compensado (céntimos)",
      totalOffsetFormatted: "Total compensado",
      journalEntryId: "Asiento principal GL",
      reversalJournalEntryId: "Asiento de reversión GL",
      settlementJournalEntryIds: "Asientos de liquidación GL",
      reversalJournalEntryIds: "Asientos de reversión GL",
      idempotentReplay: "Repetición idempotente",
    },
    widget: {
      back: "Volver",
      submitPost: "Contabilizar",
      submitReverse: "Deshacer compensación",
      glNotice:
        "La contabilización crea asientos equilibrados que reducen AR y AP por igual con saldo cero en la cuenta puente.",
      viewList: "Todas las compensaciones",
      postedSummary: "{{offsetNumber}} · {{status}} · {{total}}",
    },
  },
};
