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
    "Borrador de aviso de compensación bilateral - verifique las condiciones legales y firmas con su asesoría jurídica o contable.",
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
      description: "Revise los datos de la compensación e inténtelo de nuevo.",
    },
    unauthorized: {
      title: "Sin sesión iniciada",
      description: "Inicie sesión para gestionar compensaciones AR/AP.",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "No tiene permiso para las compensaciones de esta empresa.",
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
      description: "No se pudo conectar con el servidor. Inténtelo de nuevo.",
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
      description: "Guarde o descarte sus cambios antes de salir.",
    },
    unbalancedAllocations:
      "Ambas partes deben ser iguales y mayores que cero. Cambie los importes o use la sugerencia.",
    emptyAllocations:
      "Indique un importe en al menos una factura de cada parte.",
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
      "Si un cliente también es su proveedor, compense ambas partes y pague solo la diferencia.",
    success: {
      title: "Compensaciones cargadas",
      description: "Contrapartes elegibles y compensaciones obtenidas.",
    },
    fields: {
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
      selectedCompanyId: "ID de empresa",
      selectedCompanyName: "Empresa",
      eligibleCounterparties: "Contrapartes bilaterales elegibles",
      offsets: "Compensaciones mutuas",
      offsetNumber: "Número de compensación",
      counterpartyName: "Contraparte",
      counterpartyTaxId: "NIF / IVA",
      currency: "Moneda",
      offsetDate: "Fecha de compensación",
      totalOffsetCents: "Total compensado (céntimos)",
      totalOffsetFormatted: "Total compensado",
      status: "Estado",
      writtenNoticeReference: "Referencia de aviso",
      notes: "Notas",
      journalEntryId: "Asiento principal GL",
      reversalJournalEntryId: "Asiento de reversión GL",
      postedAt: "Contabilizado el",
      reversedAt: "Revertido el",
      createdAt: "Creado el",
      documentNumber: "Documento",
      side: "Lado",
      allocatedCents: "Asignado (céntimos)",
      allocatedFormatted: "Asignado",
      openBeforeCents: "Abierto antes (céntimos)",
      openBeforeFormatted: "Abierto antes",
      receivableOpenCents: "AR abierto (céntimos)",
      payableOpenCents: "AP abierto (céntimos)",
      maxOffsettableCents: "Máx. compensable (céntimos)",
    },
    widget: {
      createOffset: "Nueva compensación",
      allStatuses: "Todas",
      eligibleHeading: "Se deben mutuamente",
      eligibleSubtitle:
        "Facturas suyas sin cobrar y facturas de ellos sin pagar, en la misma moneda.",
      noEligibleTitle: "Nada que compensar",
      noEligibleMessage:
        "Una empresa aparece aquí cuando le debe una factura y usted le debe otra en la misma moneda.",
      openReceivables: "Le deben",
      openPayables: "Usted debe",
      maxOffsettable: "Se puede compensar",
      documentsSummary: "Emitidas: {{arCount}}, recibidas: {{apCount}}",
      createFromCounterparty: "Compensar",
      offsetsHeading: "Sus compensaciones",
      emptyTitle: "Aún no hay compensaciones",
      emptyMessage: "Elija arriba una empresa para crear la primera.",
      postAction: "Contabilizar",
      reverseAction: "Deshacer",
      viewNotice: "Ver carta",
      hideNotice: "Ocultar carta",
      downloadNotice: "Descargar carta",
      allocationsCount: "Facturas: {{count}}",
      offsetDateLabel: "{{date}}",
      noticeTitle: "Borrador de la carta a la otra empresa",
      pageInfo: "Página {{page}} de {{total}}",
      previous: "Anterior",
      next: "Siguiente",
    },
  },
  create: {
    title: "Nueva compensación",
    titleShort: "Nueva compensación",
    description:
      "Elija qué facturas se compensan entre sí. No se contabiliza nada hasta que confirme el borrador.",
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
      selectCandidate: "¿Con quién compensa?",
      selectCandidateHint:
        "Elija una contraparte para precargar facturas AR y AP abiertas.",
      receivablesSection: "Le deben",
      payablesSection: "Usted debe",
      openLabel: "Pendiente: {{amount}}",
      allocateLabel: "Importe a compensar",
      arTotalLabel: "De sus facturas emitidas",
      apTotalLabel: "De sus facturas recibidas",
      differenceLabel: "Diferencia",
      balancedBadge: "Ambas partes coinciden",
      unbalancedBadge: "Ambas partes deben ser iguales",
      autoBalance: "Sugerir importes",
      submitDraft: "Guardar borrador",
      postNow: "Contabilizar ahora",
      backToList: "Ver todas las compensaciones",
      noOpenDocs: "Seleccione una empresa con facturas AR y AP abiertas.",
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
        "Asientos contables y saldos abiertos actualizados atómicamente.",
    },
    fields: {
      offsetId: {
        label: "Compensación",
        description: "ID de la compensación a procesar.",
      },
      action: {
        label: "¿Qué quiere hacer?",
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
