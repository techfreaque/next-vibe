import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pago",
    offsetting: "compensación",
    ar: "cuentas-por-cobrar",
    ap: "cuentas-por-pagar",
    netting: "compensación bilateral",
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
      RECEIVABLE: "Por cobrar",
      PAYABLE: "Por pagar",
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
      "Uno o más documentos seleccionados ya no se pueden compensar.",
    controlAccountMissing:
      "La empresa necesita cuentas activas de clientes y proveedores que admitan asientos.",
    controlAccountInvalid:
      "La cuenta de clientes o proveedores elegida no es válida para esta empresa.",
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
      "Uno de los asientos contables está conciliado con una línea del extracto bancario y no se puede anular.",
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
        description:
          "Empresa cuyas compensaciones y facturas pendientes quieres consultar.",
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
        label: "Resultados por página",
        description: "Número de compensaciones por página.",
      },
    },
    response: {
      totalCount: "Total de compensaciones",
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
      openBeforeCents: "Importe pendiente antes de compensar (céntimos)",
      openBeforeFormatted: "Pendiente antes de compensar",
      receivableOpenCents: "Importe pendiente de cobro (céntimos)",
      payableOpenCents: "Importe pendiente de pago (céntimos)",
      maxOffsettableCents: "Máx. compensable (céntimos)",
    },
    widget: {
      createOffset: "Nueva compensación",
      eligibleHeading: "Facturas pendientes por ambas partes",
      eligibleSubtitle:
        "Tienes facturas pendientes de cobro y facturas de proveedor pendientes de pago con la misma empresa y en la misma moneda.",
      noEligibleTitle: "Nada que compensar",
      noEligibleMessage:
        "Aquí aparecen las empresas que tienen facturas pendientes contigo en ambos sentidos y en la misma moneda.",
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
    documents: "Facturas de clientes y de proveedores",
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
      description:
        "Revisa el borrador y contabiliza la compensación si los importes son correctos.",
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
        label: "Cuenta de clientes",
        description: "ID opcional de la cuenta por cobrar.",
      },
      apAccountId: {
        label: "Cuenta de proveedores",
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
        label: "Facturas pendientes de cobro",
        description:
          "Facturas de clientes pendientes de cobro e importes a compensar en céntimos.",
      },
      payableAllocations: {
        label: "Facturas pendientes de pago",
        description:
          "Facturas de proveedor aprobadas y pendientes de pago e importes a compensar en céntimos.",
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
        "Elige la otra empresa para cargar las facturas que te debe y las que le debes.",
      receivablesSection: "Lo que te deben",
      payablesSection: "Lo que debes",
      openLabel: "Pendiente: {{amount}}",
      allocateLabel: "Importe a compensar",
      arTotalLabel: "De las facturas que emitiste",
      apTotalLabel: "De las facturas que recibiste",
      differenceLabel: "Diferencia",
      balancedBadge: "Los totales coinciden",
      unbalancedBadge: "Los totales deben coincidir",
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
      "Al contabilizar la compensación, se liquidan los importes elegidos de ambas partes. Si la deshaces, vuelven a quedar pendientes.",
    success: {
      title: "Listo",
      description:
        "Se han actualizado los asientos contables y los saldos pendientes.",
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
        label: "Fecha de anulación",
        description:
          "Si dejas el campo vacío, se usa la fecha de la compensación.",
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
      journalEntryId: "Asiento contable principal",
      reversalJournalEntryId: "Asiento contable de anulación",
      settlementJournalEntryIds: "Asientos contables de compensación",
      reversalJournalEntryIds: "Asientos contables de anulación",
      idempotentReplay: "Repetición idempotente",
    },
    widget: {
      back: "Volver",
      submitPost: "Contabilizar",
      submitReverse: "Deshacer compensación",
      glNotice:
        "Los asientos contables reducen por igual lo pendiente de cobrar y de pagar. Los saldos se actualizan de inmediato y la cuenta puente queda a cero.",
      viewList: "Todas las compensaciones",
      postedSummary: "{{offsetNumber}} · {{status}} · {{total}}",
    },
  },
};
