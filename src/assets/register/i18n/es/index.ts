import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "activos fijos",
    lowValue: "activos de bajo valor",
    transfers: "traslados de activos",
    counts: "inventario de activos",
  },
  enums: {
    countStatus: {
      open: "Recuento en curso",
      approved: "Aprobado",
    },
    countResult: {
      pending: "Sin contar",
      found: "En su sitio",
      moved: "En otro sitio",
      damaged: "Dañado",
      missing: "Falta",
      unregistered: "Fuera del registro",
    },
    transferSource: {
      transfer: "Traslado",
      count: "Recuento",
      edit: "Cambio en la ficha",
    },
    lowValueState: {
      candidate: "Sin contabilizar",
      expensed: "Llevado a gasto",
      capitalized: "Activado",
    },
  },
  fields: {
    companyId: "Empresa",
    assetId: "Activo",
    inventoryNumber: "N.º de inventario",
    name: "Activo",
    acquisitionCost: "Coste de adquisición",
    currency: "Moneda",
    acquiredOn: "Adquirido el",
    location: "Ubicación",
    responsiblePerson: "Responsable",
    department: "Departamento",
    custodian: "Usuario",
    state: "Estado",
    expensedOn: "Contabilizado el",
    journalEntry: "Asiento",
    threshold: "Límite de bajo valor",
    thresholdHelp:
      "Los activos hasta este importe van directamente a gasto y se siguen controlando fuera del balance.",
    thresholdSource: "Límite fijado por",
    legalBasis: "Base legal",
    eventDate: "Fecha del asiento",
    expenseAccountId: "Cuenta de gasto",
    clearingAccountId: "Cuenta donde está la compra",
    clearingAccountHelp:
      "Normalmente la cuenta puente de altas de inmovilizado donde se contabilizó la factura del proveedor.",
    notes: "Notas",
    transferDate: "Fecha del traslado",
    toLocation: "Nueva ubicación",
    toResponsible: "Nuevo responsable",
    toResponsibleHelp: "Déjalo vacío para usar el nombre del nuevo usuario.",
    toDepartmentId: "Nuevo departamento",
    toEmployeeId: "Nuevo usuario",
    reason: "Motivo",
    source: "Origen",
    from: "De",
    to: "A",
    countDate: "Fecha del recuento",
    countNumber: "Recuento",
    scopeLocation: "Solo esta ubicación",
    scopeDepartmentId: "Solo este departamento",
    status: "Estado",
    lineId: "Línea",
    result: "Resultado",
    observedLocation: "Dónde apareció",
    note: "Nota",
    description: "Descripción del objeto",
    expected: "Esperados",
    found: "Encontrados",
    moved: "Trasladados",
    damaged: "Dañados",
    missing: "Faltan",
    unregistered: "Sin registrar",
    pending: "Sin contar",
    missingCost: "Coste de los activos que faltan",
    total: "Total",
    items: "Activos",
    transfers: "Traslados",
    counts: "Recuentos",
    lines: "Líneas",
    approvalNote: "Nota de aprobación",
    approvedBy: "Aprobado",
  },
  lowValue: {
    list: {
      title: "Activos de bajo valor",
      titleShort: "Bajo valor",
      description:
        "Activos por debajo de tu límite: a gasto en el momento y controlados para recuentos y responsables.",
      success: "Activos de bajo valor cargados",
      show: "Mostrar",
      empty: "Sin activos de bajo valor",
      emptyMessage:
        "Ningún activo en esta moneda queda por debajo del límite. Registra un activo nuevo o sube el límite.",
      sourceCompany: "Tu política contable",
      sourceProfile: "Valor del país (borrador, confírmalo con tu asesor)",
      sourceNone: "Sin definir",
      noThreshold:
        "Esta empresa aún no tiene límite de bajo valor. Fíjalo para clasificar los activos.",
      otherCurrency:
        "Activos en otra moneda, sin comparar con el límite: {{count}}",
      expense: "Llevar a gasto",
      setPolicy: "Fijar límite",
    },
    policy: {
      title: "Límite de bajo valor",
      titleShort: "Fijar límite",
      description:
        "Tu política contable: los activos hasta este importe van a gasto al comprarlos y se controlan fuera del balance.",
      success: "Límite guardado",
      submit: "Guardar límite",
    },
    expense: {
      title: "Llevar a gasto un activo de bajo valor",
      titleShort: "Llevar a gasto",
      description:
        "Contabiliza todo el coste en un solo asiento contra una cuenta de gasto. El activo sigue registrado para recuentos y responsables, pero no se amortiza.",
      success: "Activo llevado a gasto",
      submit: "Contabilizar el gasto",
      replay: "Ya contabilizado antes",
    },
  },
  transfers: {
    list: {
      title: "Traslados de activos",
      titleShort: "Traslados",
      description:
        "Quién tenía cada activo, dónde y desde cuándo: cada cambio entre ubicaciones, personas y departamentos.",
      success: "Traslados cargados",
      show: "Mostrar",
      empty: "Aún no hay traslados",
      emptyMessage: "Traslada un activo para empezar su historial.",
      newTransfer: "Trasladar un activo",
    },
    create: {
      title: "Trasladar un activo",
      titleShort: "Trasladar",
      description:
        "Pasa un activo a otra ubicación, persona o departamento. La asignación anterior y la nueva quedan en el historial.",
      success: "Activo trasladado",
      submit: "Trasladar",
    },
  },
  counts: {
    list: {
      title: "Inventario de activos",
      titleShort: "Recuentos",
      description:
        "Recuento físico de tus activos fijos: qué apareció, qué cambió de sitio, qué falta.",
      success: "Recuentos cargados",
      show: "Mostrar",
      empty: "Aún no hay recuentos",
      emptyMessage:
        "Empieza un recuento para cotejar el registro con lo que hay.",
      newCount: "Empezar recuento",
      open: "Abrir",
    },
    create: {
      title: "Empezar un recuento de activos",
      titleShort: "Empezar recuento",
      description:
        "Lista todos los activos del registro a la fecha del recuento (o una ubicación o departamento) para marcarlos en el sitio.",
      success: "Recuento iniciado",
      submit: "Empezar recuento",
    },
    detail: {
      title: "Recuento de activos",
      titleShort: "Recuento",
      description:
        "Marca cada activo y aprueba el recuento cuando todas las líneas estén hechas.",
      success: "Recuento cargado",
      record: "Anotar",
      addFind: "Añadir un objeto fuera del registro",
      approve: "Aprobar el recuento",
      retire: "Dar de baja",
      allCounted:
        "Todas las líneas están contadas. Aprueba el recuento para aplicar los traslados.",
      pendingLeft: "Líneas por contar: {{count}}",
      missingHint:
        "Los activos que faltan siguen en el registro hasta que los des de baja con un motivo.",
      approvedOn: "Aprobado el {{date}}",
    },
    record: {
      title: "Anotar un resultado del recuento",
      titleShort: "Anotar",
      description:
        "¿Qué encontraste para este activo? Para un objeto fuera del registro, deja la línea vacía y descríbelo.",
      success: "Resultado anotado",
      submit: "Guardar resultado",
    },
    approve: {
      title: "Aprobar el recuento de activos",
      titleShort: "Aprobar",
      description:
        "Cierra el recuento. Los activos encontrados en otro sitio pasan a la ubicación anotada y los que faltan se listan para darlos de baja.",
      success: "Recuento aprobado",
      submit: "Aprobar",
      moved: "Activos trasladados a su nueva ubicación: {{count}}",
      skipped:
        "Traslados omitidos porque el activo se movió tras empezar el recuento: {{count}}",
    },
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Faltan campos o no son válidos.",
    },
    network: {
      title: "Error de red",
      description: "No se puede contactar con el servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para trabajar con el registro de activos.",
    },
    forbidden: {
      title: "Sin acceso",
      description:
        "Necesitas el rol de contable, administrador o propietario en esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "Este activo o recuento no existe en esta empresa.",
    },
    server: {
      title: "Algo salió mal",
      description: "No se pudo actualizar el registro. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Ha pasado algo inesperado. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios que aún no se han guardado.",
    },
    conflict: {
      title: "Ahora no es posible",
      description:
        "El registro cambió o no está en el estado correcto. Recarga e inténtalo de nuevo.",
    },
    noThreshold: "Primero fija un límite de bajo valor para esta empresa.",
    aboveThreshold: "Este activo cuesta más que el límite de bajo valor.",
    currencyMismatch: "El activo está en otra moneda que el límite.",
    notAcquired:
      "Solo se pueden llevar a gasto como bajo valor los activos que aún no están en servicio.",
    alreadyPosted: "Este activo ya tiene una activación u otro asiento.",
    periodClosed: "La fecha del asiento cae en un periodo cerrado.",
    accountsInvalid:
      "Elige dos cuentas distintas, activas y con movimientos de esta empresa.",
    journalPostFailed: "No se pudo contabilizar el asiento.",
    retired: "Un activo dado de baja no se puede trasladar.",
    nothingChanged:
      "Cambia al menos la ubicación, la persona o el departamento.",
    dateBeforeAcquired: "La fecha es anterior a la compra del activo.",
    dateBeforeLastTransfer:
      "La fecha es anterior al último traslado del activo.",
    dateInFuture: "La fecha no puede ser futura.",
    departmentInvalid: "Elige un departamento activo de esta empresa.",
    employeeInvalid: "Elige un empleado activo de esta empresa.",
    countClosed: "Este recuento ya está aprobado.",
    pendingLines: "Cuenta todas las líneas antes de aprobar.",
    lineInvalid: "Elige una línea de este recuento.",
    descriptionRequired: "Describe el objeto que encontraste.",
    observedLocationRequired: "Indica dónde apareció el activo.",
    unregisteredNoLine:
      "Un objeto fuera del registro no tiene línea: deja la línea vacía.",
    noAssetsInScope: "Ningún activo del registro encaja con este recuento.",
  },
};
