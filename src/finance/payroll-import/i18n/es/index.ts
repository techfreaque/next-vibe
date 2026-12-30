import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  statement: {
    exampleFileName: "ejemplo-nomina.csv",
    nameColumn: "Nombre (opcional)",
    personColumn: "Número de empleado o nombre",
    columnRequired: "Elige la columna que contiene este dato.",
    zeroColumns:
      "Faltan estos importes: {{columns}}. Ponlos a cero solo si no corresponden a esta nómina.",
    acceptZeroColumns: "Usar las columnas y los importes a cero",
    paidRange: "Introduce un importe entre cero y {{amount}}.",
    people: "Coste por persona",
    employerCost: "Coste para tu empresa",
    staffPayment: "A pagar al personal",
    viewStatement: "Ver nómina",
    savedSummary:
      "Nómina de {{month}} guardada con {{employees}} filas. Revisa el coste por persona y los pagos que quedan pendientes.",
    otherDetails: "Otros datos",
    unreadableFile: "No se ha podido leer el archivo. Vuelve a seleccionarlo.",
    viewBank: "Abrir todos los movimientos bancarios",
    setupAccounts: "Elige dónde se registra la nómina en tus cuentas",
    postedNext:
      "La nómina ya figura en tus cuentas. Comprueba en tu banco qué pagos se han hecho.",
    reversedNext:
      "Se ha anulado el asiento en tus cuentas. Comprueba las transferencias que ya hiciste.",
  },
  payments: {
    open: "Pendiente de pago",
    paid: "Pagado",
    mark: "Marcar como pagado",
    options: "Opciones de pago",
    partial: "Importe ya pagado",
    record: "Registrar pago",
    linkBank: "Buscar transferencia",
    recordLinked: "Registrar pago vinculado",
    bankLinked: "Transferencia vinculada",
    undo: "Deshacer el registro",
    saved: "Pago guardado",
    undone: "Registro de pago eliminado",
    conflict:
      "El importe supera el saldo pendiente o la transferencia ya está vinculada. Revisa la nómina y vuelve a intentarlo.",
    collective: "Pagos agrupados de salarios",
    collectiveNote:
      "Los pagos agrupados reducen el saldo total. Cada fila muestra los importes asignados a esa persona.",
    otherRecipients: "Otros destinatarios",
    recognised: "Personas reconocidas en el archivo",
    payout: "Neto a pagar",
    totalCost: "Coste total para tu empresa",
    more: "Más",
    paymentId: "Identificador del pago",
    recipient: "Destinatario",
    amountCents: "Importe en céntimos",
    help: "Registra los pagos realizados en el resumen mensual.",
    missingColumns:
      "Faltan estas columnas: {{columns}}. Elige un archivo completo.",
    reviewColumns: "Revisar los importes que faltan",
  },
  tags: {
    finance: "finanzas",
    payroll: "nóminas",
    import: "importación",
    reconciliation: "conciliación",
  },
  disclaimer:
    "Pide a tu asesor laboral que revise los importes y las cuentas antes de contabilizar.",
  enums: {
    batchStatus: {
      DRAFT: "No cuadra",
      RECONCILED: "Listo para contabilizar",
      POSTED: "Contabilizado",
      REVERSED: "Asiento anulado",
    },
    importFormat: {
      CSV_STANDARD: "Archivo (CSV)",
      JSON_V1: "Archivo (JSON)",
      MANUAL_SUMMARY: "Escribir a mano",
    },
    postAction: {
      POST: "Contabilizar la nómina",
      REVERSE: "Anular el asiento",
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
        "Revisa los datos de la importación de nómina e inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Sesión no iniciada",
      description: "Inicia sesión para gestionar las importaciones de nómina.",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "No tienes permiso para importar nóminas de esta empresa.",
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
      description: "No se puede conectar con el servidor. Inténtalo de nuevo.",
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
      description: "Guarda o descarta los cambios antes de salir.",
    },
    invalidDate: "Elige una fecha válida.",
    invalidReversalDate: "Elige la fecha de pago o una posterior.",
    idempotencyConflict:
      "Esta clave de idempotencia ya se usó con otro lote de nómina.",
    duplicatePayload: "Esta nómina ya está como {{batchNumber}}.",
    mappingAccountInvalid:
      "Cada cuenta de nómina debe ser una cuenta activa e imputable de esta empresa.",
    mappingAccountTypeMismatch:
      "La cuenta {{account}} no tiene el tipo correcto para esta línea de nómina (cuentas de gasto para costes salariales, cuentas de pasivo para importes a pagar).",
    mappingMissing: "Elige primero las cuentas de nómina.",
    mappingOtherDeductionsMissing:
      "El lote incluye otras retenciones, así que debe asignarse una cuenta de pasivo para otras retenciones.",
    alreadyPosted: "Esta nómina ya está contabilizada.",
    alreadyReversed: "Este lote de nómina ya está anulado.",
    notPosted: "Solo se pueden anular lotes de nómina contabilizados.",
    unbalancedBatch:
      "Los importes no cuadran: el neto es el bruto menos impuesto, seguros y otras deducciones.",
    periodClosed: "El mes de esta fecha está cerrado en los libros.",
    exchangeRateMissing:
      "No hay tipo de cambio de {{from}} a {{to}} para la fecha de pago.",
    postingFailed:
      "No se pudo generar o contabilizar el asiento de nómina con el debe y el haber equilibrados.",
    reversalFailed: "No se pudo anular el asiento de nómina.",
    bankMatchedEntry:
      "El asiento de nómina está conciliado con un movimiento bancario y no se puede anular.",
    parse: {
      emptyPayload: "Elige un archivo o pega su contenido.",
      invalidHeader:
        "Asigna una columna a cada campo de nómina. Puedes dejar el centro de coste en blanco.",
      invalidJson:
        "Los datos JSON están mal formados o no siguen el formato de nómina JSON v1.",
      invalidRowColumnCount:
        "La línea {{line}} tiene un número de columnas distinto al de la cabecera.",
      invalidEmployeeRef:
        "Línea {{line}}: indica el nombre o el número de la persona.",
      invalidAmount:
        "La línea {{line}} tiene un importe ausente, negativo o no válido (máximo 2 decimales).",
      noLines: "Indica al menos una persona.",
      tooManyLines:
        "Un lote de nómina admite como máximo 5000 líneas de empleados.",
      totalTooLarge: "Un total del lote supera el importe máximo admitido.",
    },
  },
  list: {
    title: "Nóminas",
    titleShort: "Nóminas",
    description:
      "Importa la nómina del mes y contabilízala en un solo asiento.",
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
      totalGross: "Bruto",
      totalEmployerSocial: "Seguridad social de la empresa",
      totalEmployerHealth: "Seguro de salud de la empresa",
      totalEmployeeSocial: "Seguridad social del trabajador",
      totalEmployeeHealth: "Seguro de salud del trabajador",
      totalIncomeTax: "IRPF retenido",
      totalOtherDeductions: "Otras retenciones",
      totalNetPayable: "Neto",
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
      configureAccounts: "Cuentas de nómina",
      importPayroll: "Incorporar nómina",
      disclaimerTitle: "Pide una revisión",
      profileNotConfiguredTitle: "No hay cuentas sugeridas para este país",
      profileNotConfiguredMessage:
        "Elige las cuentas a mano. Los demás pasos son los mismos.",
      profileDraftTitle: "Las cuentas sugeridas aún no están revisadas",
      profileDraftMessage:
        "Pide a tu asesor laboral que confirme las cuentas antes de contabilizar.",
      mappingHeading: "Cuentas de nómina",
      mappingSubtitle: "Estas cuentas se usan en cada nómina que contabilices.",
      mappingEmptyTitle: "Elige las cuentas de nómina una sola vez",
      mappingEmptyMessage:
        "Después podrás contabilizar cada nómina con un clic.",
      suggestedLabel: "Sugerida: {{code}}",
      notMapped: "Sin elegir",
      emptyTitle: "Aún no hay nóminas",
      emptyMessage:
        "Sube el archivo del programa de nóminas o introduce los datos de los recibos.",
      balancedYes: "Cuadrado",
      balancedNo: "Descuadrado",
      details: "Detalles",
      postAction: "Revisar y contabilizar",
      reverseAction: "Anular asiento",
      discrepancyHeading: "Los importes no cuadran",
      discrepancyMessage:
        "Diferencia de {{amount}}. Corrige el archivo y vuelve a importarlo.",
      previewHeading: "Esto se contabilizará",
      sideDebit: "Debe",
      sideCredit: "Haber",
      chooseAccounts: "Elegir cuentas",
    },
  },
  mapping: {
    title: "Cuentas de nómina",
    titleShort: "Cuentas de nómina",
    description:
      "Elige una sola vez la cuenta que corresponde a cada parte de la nómina.",
    success: {
      title: "Cuentas guardadas",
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
      submit: "Guardar",
      savedMessage:
        "A partir de ahora cada nómina se contabiliza en estas cuentas.",
      backToList: "Todas las nóminas",
      hint: "La parte del empleado y la de la empresa van a la misma cuenta.",
    },
  },
  import: {
    manual: {
      person: "Persona (nombre o número)",
      costCentre: "Centro de coste (opcional)",
      gross: "Bruto",
      incomeTax: "IRPF / impuesto",
      employeeSocial: "Seg. social, empleado",
      employeeHealth: "Salud, empleado",
      otherDeductions: "Otras deducciones",
      netPayable: "Neto a pagar",
      employerSocial: "Seg. social, empresa",
      employerHealth: "Salud, empresa",
      add: "Añadir persona",
      remove: "Quitar persona {{number}}",
    },
    title: "Incorporar la nómina",
    titleShort: "Incorporar nómina",
    description:
      "Sube el archivo de tu programa de nóminas o introduce los importes de los recibos. Todavía no se contabiliza nada.",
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
        label: "¿Cómo lo introduce?",
        description:
          "Sube un archivo, pega su contenido o introduce los importes a mano.",
      },
      payrollPeriod: {
        label: "Mes de la nómina",
        description: "El mes trabajado.",
        placeholder: "2026-01",
      },
      payDate: {
        label: "Fecha de pago",
        description:
          "Revisa la fecha sugerida e indica cuándo pagaste o cuándo piensas pagar.",
        placeholder: "2026-02-10",
      },
      currency: {
        label: "Moneda",
        description: "Solo si no es la moneda de la empresa.",
        placeholder: "EUR",
      },
      sourceFileName: {
        label: "Nombre del archivo",
        description: "Para encontrar el archivo más adelante.",
        placeholder: "nomina-2026-01.csv",
      },
      rawPayload: {
        label: "O pega aquí el contenido",
        description: "Tal como lo genera tu programa de nóminas.",
        placeholder: "Pega el contenido del archivo",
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
      submit: "Comprobar y guardar",
      reconciledTitle: "Guardado. Los importes cuadran.",
      draftTitle: "Guardado, pero los importes no cuadran",
      resultSummary:
        "{{batchNumber}} · {{status}} · Empleados: {{employees}} · bruto {{gross}} · neto {{net}}",
      reviewAndPost: "Revisar y contabilizar",
      backToList: "Todas las nóminas",
      insertSample: "Poner un ejemplo",
      csvHeaderHint:
        "Usa los nombres de columna de tu programa de nóminas. Si alguno no se reconoce, puedes asignarlo más abajo.",
      mapColumns: "Asignar columnas de nómina",
      noColumn: "Ninguna columna seleccionada",
      sourceColumn: "Columna {{index}}: {{header}}",
      useColumns: "Usar estas columnas",
      downloadSample: "Descargar CSV de ejemplo",
      liveBalanced: "Los importes cuadran",
      liveUnbalanced: "Los importes no cuadran",
      liveSummary:
        "Empleados: {{employees}} · bruto {{gross}} · neto {{net}} · diferencia {{discrepancy}}",
      liveInvalid: "Aún incompleto o ilegible",
      liveInvalidMessage: "Revisa la línea {{line}}.",
      chooseFile: "Elegir archivo",
      otherFile: "Elegir otro archivo",
      dropHint:
        "Elige la tabla (.csv) o el archivo de datos (.json o .txt) de tu asesoría.",
    },
  },
  post: {
    title: "Contabilizar la nómina",
    titleShort: "Contabilizar nómina",
    description: "Un solo asiento para toda la nómina. Se puede anular.",
    success: {
      title: "Hecho",
      description: "El asiento de nómina se contabilizó o se anuló.",
    },
    fields: {
      batchId: {
        label: "Lote de nómina",
        description: "Lote de nómina que se contabiliza o se anula.",
      },
      action: {
        label: "¿Qué quiere hacer?",
        description: "Contabilizar el lote en el libro mayor o anularlo.",
      },
      idempotencyKey: {
        label: "Clave de idempotencia",
        description:
          "Repetir la llamada con la misma clave devuelve el resultado original sin contabilizar dos veces.",
        placeholder: "post-pay-2026-01-001",
      },
      reversalDate: {
        label: "Anular con fecha",
        description: "Vacío significa la fecha de pago.",
        placeholder: "2026-02-10",
      },
      reversalReason: {
        label: "¿Por qué?",
        description: "El motivo se guarda con el asiento contable.",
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
      submitPost: "Contabilizar ahora",
      submitReverse: "Anular asiento",
      postedSummary: "{{batchNumber}} · {{status}} · bruto {{gross}}",
      viewList: "Todas las nóminas",
      journalHeading: "En los libros",
      glNotice: "El mes de la fecha de pago debe seguir abierto.",
    },
  },
};
