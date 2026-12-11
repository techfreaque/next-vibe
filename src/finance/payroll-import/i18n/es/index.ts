import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    finance: "finanzas",
    payroll: "nóminas",
    import: "importación",
    reconciliation: "conciliación",
  },
  disclaimer:
    "Borrador pendiente de revisión: antes de contabilizar, pida a su asesor laboral que revise los importes de la nómina y la asignación de cuentas.",
  enums: {
    batchStatus: {
      DRAFT: "Borrador",
      RECONCILED: "Conciliado",
      POSTED: "Contabilizado",
      REVERSED: "Anulado",
    },
    importFormat: {
      CSV_STANDARD: "CSV estándar",
      JSON_V1: "JSON v1",
      MANUAL_SUMMARY: "Líneas resumen manuales",
    },
    postAction: {
      POST: "Contabilizar la nómina en el libro mayor",
      REVERSE: "Anular la nómina contabilizada",
    },
    legKey: {
      GROSS_WAGE_EXPENSE: "Gasto de sueldos brutos",
      EMPLOYER_SOCIAL_EXPENSE: "Seguridad social a cargo de la empresa",
      EMPLOYER_HEALTH_EXPENSE: "Seguro de salud a cargo de la empresa",
      NET_WAGES_PAYABLE: "Remuneraciones netas pendientes de pago",
      INCOME_TAX_PAYABLE: "Retenciones de IRPF a ingresar",
      SOCIAL_FUND_PAYABLE: "Organismos de la seguridad social acreedores",
      HEALTH_FUND_PAYABLE: "Seguro de salud acreedor",
      OTHER_DEDUCTIONS_PAYABLE: "Otras retenciones a ingresar",
    },
  },
  errors: {
    validation: {
      title: "Datos no válidos",
      description:
        "Revise los datos de la importación de nómina e inténtelo de nuevo.",
    },
    unauthorized: {
      title: "Sesión no iniciada",
      description: "Inicie sesión para gestionar las importaciones de nómina.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "No tiene permiso para las importaciones de nómina de esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró el lote de nómina.",
    },
    conflict: {
      title: "Conflicto",
      description:
        "El lote de nómina no se puede procesar en su estado actual.",
    },
    network: {
      title: "Error de red",
      description: "No se puede conectar con el servidor. Inténtelo de nuevo.",
    },
    server: {
      title: "Error del servidor",
      description:
        "Se produjo un error inesperado al procesar el lote de nómina.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Se produjo un error inesperado.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarde o descarte los cambios antes de salir.",
    },
    invalidDate: "La fecha debe ser una fecha válida con formato AAAA-MM-DD.",
    invalidReversalDate:
      "La fecha de anulación debe ser una fecha válida (AAAA-MM-DD) igual o posterior a la fecha de pago.",
    idempotencyConflict:
      "Esta clave de idempotencia ya se usó con otro lote de nómina.",
    duplicatePayload:
      "Estos mismos datos de nómina ya se importaron como lote {{batchNumber}}.",
    mappingAccountInvalid:
      "Cada cuenta de nómina debe ser una cuenta activa e imputable de esta empresa.",
    mappingAccountTypeMismatch:
      "La cuenta {{account}} no tiene el tipo correcto para esta línea de nómina (cuentas de gasto para costes salariales, cuentas de pasivo para importes a pagar).",
    mappingMissing:
      "Configure la asignación de cuentas de nómina de esta empresa antes de contabilizar.",
    mappingOtherDeductionsMissing:
      "El lote incluye otras retenciones, así que debe asignarse una cuenta de pasivo para otras retenciones.",
    alreadyPosted: "Este lote de nómina ya está contabilizado.",
    alreadyReversed: "Este lote de nómina ya está anulado.",
    notPosted: "Solo se pueden anular lotes de nómina contabilizados.",
    unbalancedBatch:
      "El lote de nómina no cuadra. Cada línea y el total del lote deben cumplir: bruto = neto + IRPF + cotizaciones del trabajador + otras retenciones.",
    periodClosed:
      "No hay ningún periodo contable abierto para la fecha de contabilización o de anulación.",
    exchangeRateMissing:
      "No hay tipo de cambio de {{from}} a {{to}} para la fecha de pago.",
    postingFailed:
      "No se pudo crear ni contabilizar el asiento de nómina cuadrado.",
    reversalFailed: "No se pudo anular el asiento de nómina.",
    bankMatchedEntry:
      "El asiento de nómina está conciliado con un movimiento bancario y no se puede anular.",
    parse: {
      emptyPayload: "Los datos de nómina están vacíos.",
      invalidHeader:
        "La cabecera CSV debe ser: employeeRef,costCentreCode,gross,employerSocial,employerHealth,employeeSocial,employeeHealth,incomeTax,otherDeductions,netPayable",
      invalidJson:
        "Los datos JSON están mal formados o no siguen el formato de nómina JSON v1.",
      invalidRowColumnCount:
        "La línea {{line}} no tiene exactamente 10 columnas.",
      invalidEmployeeRef:
        "La línea {{line}} tiene una referencia de empleado vacía o demasiado larga.",
      invalidAmount:
        "La línea {{line}} tiene un importe ausente, negativo o no válido (máximo 2 decimales).",
      noLines: "Los datos de nómina no contienen líneas de empleados.",
      tooManyLines:
        "Un lote de nómina admite como máximo 5000 líneas de empleados.",
      totalTooLarge: "Un total del lote supera el importe máximo admitido.",
    },
  },
  list: {
    title: "Importación de nóminas externas",
    titleShort: "Importar nóminas",
    description:
      "Importe los diarios de nómina de su programa de nóminas, concílielos al céntimo y contabilice un único asiento cuadrado en el libro mayor.",
    success: {
      title: "Lotes de nómina cargados",
      description:
        "Se cargaron los lotes de nómina y la asignación de cuentas.",
    },
    fields: {
      companyId: {
        label: "Empresa",
        description: "Empresa cuyos lotes de nómina quiere ver.",
      },
      status: {
        label: "Estado",
        description: "Filtrar los lotes de nómina por estado.",
        placeholder: "Todos los estados",
      },
      page: {
        label: "Página",
        description: "Número de página de la lista de lotes.",
      },
      pageSize: {
        label: "Lotes por página",
        description: "Número de lotes por página.",
      },
    },
    response: {
      totalCount: "Total de lotes",
      selectedCompanyId: "ID de la empresa seleccionada",
      selectedCompanyName: "Empresa",
      selectedCompanyCurrency: "Moneda de la empresa",
      profileStatus: "Estado del perfil de país",
      profileId: "Perfil de país",
      mappingConfigured: "Asignación de cuentas configurada",
      disclaimer: "Aviso",
      legKey: "Línea del asiento",
      accountCode: "Código de cuenta",
      accountName: "Nombre de la cuenta",
      suggestedAccountCode: "Cuenta sugerida",
      batchNumber: "Número de lote",
      payrollPeriod: "Periodo de nómina",
      payDate: "Fecha de pago",
      sourceFormat: "Formato de origen",
      sourceFileName: "Archivo de origen",
      sourceSha256: "SHA-256 del origen",
      currency: "Moneda",
      employeeCount: "Empleados",
      totalGross: "Sueldos brutos",
      totalEmployerSocial: "Seguridad social de la empresa",
      totalEmployerHealth: "Seguro de salud de la empresa",
      totalEmployeeSocial: "Seguridad social del trabajador",
      totalEmployeeHealth: "Seguro de salud del trabajador",
      totalIncomeTax: "IRPF retenido",
      totalOtherDeductions: "Otras retenciones",
      totalNetPayable: "Sueldos netos a pagar",
      isBalanced: "Cuadrado",
      discrepancy: "Diferencia",
      status: "Estado",
      notes: "Notas",
      createdAt: "Importado el",
      postedAt: "Contabilizado el",
      reversedAt: "Anulado el",
      employeeRef: "Referencia del empleado",
      side: "Lado",
      amount: "Importe",
    },
    widget: {
      configureAccounts: "Configurar cuentas",
      importPayroll: "Importar nómina",
      allStatuses: "Todos",
      disclaimerTitle: "Requiere revisión del asesor",
      profileNotConfiguredTitle: "Sin configurar para este país",
      profileNotConfiguredMessage:
        "Aún no hay perfil de nómina para el país de esta empresa. Puede importar, conciliar y contabilizar nóminas con las cuentas que asigne usted. Las cuentas sugeridas aparecerán cuando el país esté configurado.",
      profileDraftTitle: "Perfil de país en borrador, requiere revisión",
      profileDraftMessage:
        "Las cuentas sugeridas para este país son un borrador. Pida a su asesor laboral que confirme la asignación de las cotizaciones antes de contabilizar.",
      mappingHeading: "Asignación de cuentas de nómina",
      mappingSubtitle:
        "Cuentas del libro mayor usadas en cada línea del asiento de nómina.",
      mappingEmptyTitle: "Aún sin asignación de cuentas",
      mappingEmptyMessage:
        "Asigne las líneas de nómina a sus cuentas antes de contabilizar un lote.",
      suggestedLabel: "Sugerida: {{code}}",
      notMapped: "Sin asignar",
      batchesHeading: "Lotes de nómina",
      emptyTitle: "Aún no hay lotes de nómina",
      emptyMessage:
        "Importe un CSV, un JSON o líneas resumen desde su programa de nóminas.",
      employeesCount: "{{count}} empleados",
      payDateLabel: "Pago el {{date}}",
      balancedYes: "Cuadrado",
      balancedNo: "Descuadrado",
      details: "Detalles",
      hideDetails: "Ocultar detalles",
      postAction: "Revisar y contabilizar",
      reverseAction: "Anular",
      discrepancyHeading: "El lote no cuadra",
      discrepancyMessage:
        "Diferencia de {{amount}}. Corrija los datos de origen e impórtelos de nuevo. Un lote descuadrado no se puede contabilizar.",
      previewHeading: "Vista previa del asiento",
      sideDebit: "Debe",
      sideCredit: "Haber",
      pageInfo: "Página {{page}} de {{total}}",
      previous: "Anterior",
      next: "Siguiente",
    },
  },
  mapping: {
    title: "Asignación de cuentas de nómina",
    titleShort: "Cuentas de nómina",
    description:
      "Elija las cuentas del libro mayor que se usan al contabilizar un lote de nómina.",
    success: {
      title: "Asignación guardada",
      description: "Se guardó la asignación de cuentas de nómina.",
    },
    fields: {
      companyId: {
        label: "Empresa",
        description: "Empresa a la que se aplica esta asignación.",
      },
      expenseAccount: {
        description: "Cuenta de gasto de esta empresa.",
      },
      liabilityAccount: {
        description: "Cuenta de pasivo de esta empresa.",
      },
      otherDeductionsAccount: {
        description:
          "Cuenta de pasivo opcional, necesaria solo si los lotes incluyen otras retenciones.",
      },
    },
    response: {
      saved: "Guardado",
      mappingId: "ID de la asignación",
      updatedAt: "Actualizado el",
    },
    widget: {
      back: "Volver",
      submit: "Guardar asignación",
      savedMessage:
        "Los lotes de nómina de esta empresa se contabilizarán con las cuentas guardadas.",
      backToList: "Volver a los lotes de nómina",
      hint: "Las cotizaciones del trabajador y de la empresa usan las mismas cuentas de pasivo de seguridad social y salud.",
    },
  },
  import: {
    title: "Importar diario de nómina",
    titleShort: "Importar nómina",
    description:
      "Pegue o suba un diario de nómina. Los importes se convierten al céntimo exacto y cada línea y el total del lote se comprueban con la ecuación de nómina.",
    success: {
      title: "Lote de nómina importado",
      description:
        "El lote de nómina se leyó, recibió su huella SHA-256 y se guardó.",
    },
    fields: {
      companyId: {
        label: "Empresa",
        description: "Empresa a la que pertenece la nómina.",
      },
      sourceFormat: {
        label: "Formato",
        description: "Formato de los datos de nómina.",
      },
      payrollPeriod: {
        label: "Periodo de nómina",
        description: "Mes que cubre la nómina, con formato AAAA-MM.",
        placeholder: "2026-01",
      },
      payDate: {
        label: "Fecha de pago",
        description:
          "Fecha de contabilización del asiento, con formato AAAA-MM-DD.",
        placeholder: "2026-02-10",
      },
      currency: {
        label: "Moneda",
        description:
          "Código ISO de moneda de 3 letras. Por defecto, la moneda de la empresa.",
        placeholder: "EUR",
      },
      sourceFileName: {
        label: "Nombre del archivo de origen",
        description: "Nombre opcional del archivo de nómina exportado.",
        placeholder: "nomina-2026-01.csv",
      },
      rawPayload: {
        label: "Datos de nómina",
        description:
          "Texto CSV o JSON tal como lo exporta el programa de nóminas.",
        placeholder: "employeeRef,costCentreCode,gross,...",
      },
      manualLines: {
        label: "Líneas resumen manuales (JSON)",
        description:
          "Lista de líneas de empleados, todos los importes en céntimos enteros.",
      },
      notes: {
        label: "Notas",
        description: "Notas internas opcionales para este lote.",
        placeholder: "Nómina mensual ordinaria",
      },
      idempotencyKey: {
        label: "Clave de idempotencia",
        description:
          "Clave opcional: un reintento devuelve el mismo lote en lugar de importarlo dos veces.",
        placeholder: "import-2026-01-v1",
      },
    },
    response: {
      id: "ID del lote",
      idempotentReplay: "Llamada repetida",
    },
    widget: {
      back: "Volver",
      submit: "Importar lote",
      reconciledTitle: "Lote conciliado",
      draftTitle: "Guardado como borrador, hay una diferencia",
      resultSummary:
        "{{batchNumber}} · {{status}} · {{employees}} empleados · bruto {{gross}} · neto {{net}}",
      reviewAndPost: "Revisar y contabilizar",
      backToList: "Volver a los lotes de nómina",
      insertSample: "Insertar ejemplo ficticio",
      csvHeaderHint:
        "Cabecera: employeeRef,costCentreCode,gross,employerSocial,employerHealth,employeeSocial,employeeHealth,incomeTax,otherDeductions,netPayable",
      liveBalanced: "Los datos cuadran",
      liveUnbalanced: "Los datos no cuadran",
      liveSummary:
        "{{employees}} empleados · bruto {{gross}} · neto {{net}} · diferencia {{discrepancy}}",
      liveInvalid: "No se pueden leer los datos",
      liveInvalidMessage: "Revise los datos cerca de la línea {{line}}.",
    },
  },
  post: {
    title: "Contabilizar nómina",
    titleShort: "Contabilizar nómina",
    description:
      "Contabilice un lote de nómina conciliado como un único asiento cuadrado en el libro mayor, o anule un lote contabilizado.",
    success: {
      title: "Asiento de nómina actualizado",
      description: "El asiento de nómina se contabilizó o se anuló.",
    },
    fields: {
      batchId: {
        label: "Lote de nómina",
        description: "Lote de nómina que se contabiliza o se anula.",
      },
      action: {
        label: "Acción",
        description: "Contabilizar el lote en el libro mayor o anularlo.",
      },
      idempotencyKey: {
        label: "Clave de idempotencia",
        description:
          "Repetir la llamada con la misma clave devuelve el resultado original sin contabilizar dos veces.",
        placeholder: "post-pay-2026-01-001",
      },
      reversalDate: {
        label: "Fecha de anulación",
        description:
          "Por defecto, la fecha de pago. Debe ser igual o posterior y estar en un periodo abierto.",
        placeholder: "2026-02-10",
      },
      reversalReason: {
        label: "Motivo de la anulación",
        description: "Nota opcional guardada en la anulación.",
        placeholder: "Nómina calculada mal",
      },
    },
    response: {
      id: "ID del lote",
      journalEntryId: "ID del asiento",
      reversalJournalEntryId: "ID del asiento de anulación",
    },
    widget: {
      back: "Volver",
      submitPost: "Contabilizar en el libro mayor",
      submitReverse: "Anular el asiento",
      postedSummary: "{{batchNumber}} · {{status}} · bruto {{gross}}",
      viewList: "Volver a los lotes de nómina",
      journalHeading: "Líneas del asiento",
      glNotice:
        "Para contabilizar necesita un periodo abierto en la fecha de pago, una asignación de cuentas guardada y un lote cuadrado al céntimo.",
    },
  },
};
