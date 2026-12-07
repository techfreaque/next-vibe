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
      POSTED: "Contabilizado",
      REVERSED: "Revertido",
    },
    offsetSide: {
      RECEIVABLE: "Por cobrar (AR)",
      PAYABLE: "Por pagar (AP)",
    },
    postAction: {
      POST: "Contabilizar compensación",
      REVERSE: "Revertir compensación",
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
      "La suma de asignaciones por cobrar debe igualar la de asignaciones por pagar y ser mayor que cero.",
    emptyAllocations:
      "Seleccione al menos una factura de cliente abierta y una factura de proveedor aprobada.",
    duplicateDocument:
      "Cada documento solo puede aparecer una vez por compensación.",
    invalidAllocationAmount:
      "Cada importe asignado debe ser un entero positivo en céntimos.",
    mixedCurrency:
      "Todos los documentos deben tener la misma moneda que la compensación.",
    overAllocation:
      "El importe asignado supera el saldo abierto actual de {{documentNumber}}.",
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
    title: "Compensación mutua AR/AP",
    titleShort: "Compensación AR/AP",
    description:
      "Consulte saldos bilaterales elegibles, cree borradores equilibrados, contabilice en el libro mayor y revise avisos de compensación.",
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
        placeholder: "EUR",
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
      createOffset: "Crear compensación",
      allStatuses: "Todos los estados",
      eligibleHeading: "Contrapartes bilaterales elegibles",
      eligibleSubtitle:
        "Contrapartes con facturas de clientes abiertas (AR) y facturas de proveedores aprobadas (AP) en la misma moneda.",
      noEligibleTitle: "Sin saldos bilaterales elegibles",
      noEligibleMessage:
        "Las contrapartes aparecerán aquí cuando tengan facturas AR y AP abiertas en la misma moneda.",
      openReceivables: "AR abierto",
      openPayables: "AP abierto",
      maxOffsettable: "Máx. compensable",
      documentsSummary: "{{arCount}} AR · {{apCount}} AP",
      createFromCounterparty: "Crear compensación",
      offsetsHeading: "Compensaciones mutuas",
      emptyTitle: "Sin compensaciones aún",
      emptyMessage:
        "Cree una compensación equilibrada desde una contraparte elegible o ingrese asignaciones manualmente.",
      postAction: "Contabilizar",
      reverseAction: "Revertir",
      viewNotice: "Aviso",
      hideNotice: "Ocultar aviso",
      downloadNotice: "Descargar aviso (.md)",
      allocationsCount: "{{count}} asignaciones",
      offsetDateLabel: "Fecha: {{date}}",
      noticeTitle: "Borrador de aviso de compensación bilateral",
      pageInfo: "Página {{page}} de {{total}}",
      previous: "Anterior",
      next: "Siguiente",
    },
  },
  create: {
    title: "Crear compensación AR/AP",
    titleShort: "Crear compensación",
    description:
      "Crea un borrador equilibrado entre facturas abiertas por cobrar y por pagar de la misma contraparte.",
    success: {
      title: "Borrador de compensación creado",
      description: "Borrador equilibrado guardado y listo para contabilizar.",
    },
    fields: {
      companyId: {
        label: "Empresa",
        description: "Empresa que crea la compensación.",
      },
      counterpartyName: {
        label: "Nombre de la contraparte",
        description: "Razón social de la contraparte.",
        placeholder: "Danube Partner S.L.",
      },
      counterpartyTaxId: {
        label: "NIF / IVA de la contraparte",
        description: "Identificador fiscal opcional.",
        placeholder: "ESB12345678",
      },
      currency: {
        label: "Moneda",
        description: "Código ISO de 3 letras compartido por los documentos.",
        placeholder: "EUR",
      },
      offsetDate: {
        label: "Fecha de compensación",
        description: "Fecha contable efectiva (AAAA-MM-DD).",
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
        label: "Referencia del aviso escrito",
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
      selectCandidate: "Seleccionar contraparte elegible",
      selectCandidateHint:
        "Elija una contraparte para precargar facturas AR y AP abiertas.",
      receivablesSection: "Facturas por cobrar (AR)",
      payablesSection: "Facturas por pagar (AP)",
      openLabel: "Abierto: {{amount}}",
      allocateLabel: "Importe a compensar",
      arTotalLabel: "Total AR",
      apTotalLabel: "Total AP",
      differenceLabel: "Diferencia",
      balancedBadge: "Equilibrado",
      unbalancedBadge: "Desequilibrado",
      autoBalance: "Equilibrar automáticamente",
      submitDraft: "Guardar borrador",
      postNow: "Contabilizar ahora",
      backToList: "Ver todas las compensaciones",
      noOpenDocs: "Seleccione una empresa con facturas AR y AP abiertas.",
    },
  },
  post: {
    title: "Contabilizar o revertir compensación",
    titleShort: "Contabilizar / Revertir",
    description:
      "Contabiliza atómicamente un borrador en el libro mayor o revierte una compensación contabilizada.",
    success: {
      title: "Compensación actualizada",
      description:
        "Asientos contables y saldos abiertos actualizados atómicamente.",
    },
    fields: {
      offsetId: {
        label: "Compensación mutua",
        description: "ID de la compensación a procesar.",
      },
      action: {
        label: "Acción",
        description: "POST para contabilizar o REVERSE para revertir.",
      },
      idempotencyKey: {
        label: "Clave de idempotencia",
        description: "Clave opcional para reintentos seguros.",
        placeholder: "post-offset-001",
      },
      reversalDate: {
        label: "Fecha de reversión",
        description:
          "Fecha opcional AAAA-MM-DD para los asientos de reversión.",
        placeholder: "2026-12-08",
      },
      reversalReason: {
        label: "Motivo de reversión",
        description: "Nota opcional registrada en la reversión.",
        placeholder: "La contraparte impugnó la asignación",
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
      submitPost: "Contabilizar compensación",
      submitReverse: "Revertir compensación",
      glNotice:
        "La contabilización crea asientos equilibrados que reducen AR y AP por igual con saldo cero en la cuenta puente.",
      viewList: "Volver a compensaciones",
      postedSummary: "{{offsetNumber}} · {{status}} · {{total}}",
    },
  },
};
