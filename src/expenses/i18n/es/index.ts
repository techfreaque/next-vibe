import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Gastos",
  tags: {
    expenses: "Gastos",
  },
  enums: {
    reportStatus: {
      draft: "Borrador",
      submitted: "Enviado",
      approved: "Aprobado",
      refused: "Rechazado",
      posted: "Contabilizado",
      paid: "Reembolsado",
      cancelled: "Cancelado",
    },
    paidBy: {
      employee: "Empleado (a reembolsar)",
      company: "Empresa",
    },
    reportScope: {
      all: "Todos los informes",
      mine: "Mis informes",
      toApprove: "Pendientes de aprobar",
      toPost: "Pendientes de contabilizar",
      toReimburse: "Pendientes de reembolsar",
    },
  },
  fields: {
    companyId: {
      label: "Empresa",
      description: "La empresa a la que pertenecen los informes de gastos.",
    },
    reportId: {
      label: "Informe de gastos",
      description: "El informe de gastos que se va a abrir.",
    },
    lineId: {
      label: "Línea de gasto",
      description: "La línea que se va a eliminar.",
    },
    employeeId: {
      label: "Empleado",
      description:
        "Quién hizo el gasto. Déjelo vacío para presentar el informe a su nombre.",
      placeholder: "Elegir un empleado",
    },
    employeeFilter: {
      description: "Solo los informes de este empleado.",
    },
    title: {
      label: "Título",
      description: "Motivo de los gastos, por ejemplo un viaje o un mes.",
      placeholder: "Feria en Barcelona, marzo",
    },
    currency: {
      label: "Moneda",
      description:
        "Moneda de los tickets. Por defecto, la moneda de la empresa.",
      placeholder: "Moneda de la empresa",
    },
    expenseDate: {
      label: "Fecha",
      description: "Fecha que figura en el ticket.",
    },
    description: {
      label: "Descripción",
      description:
        "Qué se compró, por ejemplo un billete de tren Madrid-Barcelona.",
      placeholder: "Billete de tren Madrid-Barcelona",
    },
    merchant: {
      label: "Proveedor",
      description: "A quién se pagó: la tienda, la aerolínea o el restaurante.",
      placeholder: "Renfe",
    },
    accountId: {
      label: "Cuenta de gasto",
      description:
        "Cuenta a la que se imputa el gasto (viajes, comidas, oficina). Vacío = gastos generales.",
      placeholder: "Elegir una cuenta de gasto",
    },
    amount: {
      label: "Importe (con IVA)",
      description: "Total del ticket, IVA incluido.",
    },
    taxRate: {
      label: "Tipo de IVA %",
      description:
        "Tipo de IVA del ticket, por ejemplo 21 o 10. 0 si no lleva IVA.",
    },
    paidBy: {
      label: "Pagado por",
      description:
        "Empleado = lo adelantó de su bolsillo y se le reembolsa. Empresa = pagado con la tarjeta de empresa o en efectivo.",
    },
    dimensionId: {
      label: "Centro de coste o proyecto",
      description: "Dimensión analítica en la que se imputa el gasto.",
      placeholder: "Elegir una dimensión",
    },
    projectId: {
      label: "Proyecto",
      description: "Proyecto al que se imputa el gasto.",
    },
    refusedReason: {
      label: "Motivo",
      description: "Por qué se devuelve el informe al empleado.",
      placeholder: "Falta la factura del hotel.",
    },
    postingDate: {
      label: "Fecha contable",
      description: "Fecha del asiento contable. Por defecto, hoy.",
    },
    companyPaidAccountId: {
      label: "Cuenta de pago",
      description:
        "Cuenta de tarjeta, banco o caja con la que se pagaron las líneas a cargo de la empresa.",
      placeholder: "Elegir la tarjeta o la cuenta bancaria",
    },
    bankAccountId: {
      label: "Pagar desde",
      description:
        "Cuenta bancaria o de caja de la que sale el dinero. Vacío = banco principal.",
      placeholder: "Elegir una cuenta bancaria",
    },
    paidAt: {
      label: "Fecha de pago",
      description: "Fecha en que se paga al empleado. Por defecto, hoy.",
    },
    scope: {
      label: "Vista",
      description: "Qué informes mostrar.",
    },
    status: {
      label: "Estado",
      description: "Solo los informes en este estado.",
    },
    search: {
      label: "Buscar",
      description: "Número, título o empleado.",
      placeholder: "Buscar por número, título o empleado",
    },
    page: {
      label: "Página",
      description: "Página de la lista.",
    },
    pageSize: {
      label: "Por página",
      description: "Informes por página.",
    },
  },
  response: {
    id: "ID",
    count: "Informes",
    currentPage: "Página",
    pageSizeApplied: "Por página",
    pageCount: "Páginas",
    selectedCompanyId: "Empresa",
    canCreate: "Puede crear informes de gastos",
    canRecordBills: "Puede registrar facturas de proveedores",
    canManageEmployees: "Puede gestionar empleados",
    canWrite: "Puede editar",
    reportNumber: "Número",
    title: "Título",
    employeeName: "Empleado",
    status: "Estado",
    currency: "Moneda",
    total: "Total",
    taxAmount: "IVA",
    netAmount: "Base imponible",
    reimbursableTotal: "A reembolsar",
    companyPaidTotal: "Pagado por la empresa",
    firstExpenseDate: "Fecha",
    lineCount: "Líneas",
    submittedAt: "Enviado",
    approvedAt: "Aprobado",
    refusedReason: "Motivo del rechazo",
    journalEntryNumber: "Asiento contable",
    postedAt: "Contabilizado",
    paymentJournalEntryNumber: "Asiento de pago",
    paidAt: "Reembolsado",
    createdAt: "Creado",
    receiptCount: "Tickets",
    receiptsRequired: "Tickets obligatorios",
    lines: "Líneas de gasto",
    report: "Informe de gastos",
    canEdit: "Puede editar",
    canSubmit: "Puede enviar",
    canDecide: "Puede decidir",
    canPost: "Puede contabilizar",
    canReimburse: "Puede reembolsar",
    canCancel: "Puede cancelar",
  },
  create: {
    title: "Nuevo informe de gastos",
    titleShort: "Nuevo informe",
    description:
      "Abra un informe de gastos a su nombre o, como propietario, administrador o contable, para un empleado.",
    success: {
      title: "Informe creado",
      description: "Añada los gastos y adjunte los tickets.",
    },
    widget: {
      submit: "Crear informe",
      selfHint:
        "Deje el empleado vacío para presentarlo a su nombre. Su cuenta debe estar vinculada a un empleado.",
    },
  },
  list: {
    title: "Informes de gastos",
    titleShort: "Informes de gastos",
    description:
      "Informes de gastos por estado: los suyos, los pendientes de su aprobación y los pendientes de contabilizar o reembolsar.",
    success: {
      title: "Informes cargados",
      description: "Se muestran los informes de gastos.",
    },
  },
  get: {
    title: "Informe de gastos",
    titleShort: "Informe",
    description:
      "Un informe de gastos con sus líneas, tickets, aprobación y asientos contables.",
    success: {
      title: "Informe cargado",
      description: "Se muestra el informe de gastos.",
    },
  },
  update: {
    title: "Editar informe de gastos",
    titleShort: "Editar",
    description:
      "Cambie el título o la moneda mientras el informe esté en borrador.",
    success: {
      title: "Informe guardado",
      description: "Los cambios se han guardado.",
    },
    widget: {
      submit: "Guardar",
    },
  },
  lineAdd: {
    title: "Añadir gasto",
    titleShort: "Añadir gasto",
    description:
      "Añada un ticket al informe: fecha, concepto, importe con IVA, tipo de IVA y quién pagó.",
    success: {
      title: "Gasto añadido",
      description: "Los totales del informe se han actualizado.",
    },
    widget: {
      submit: "Añadir gasto",
    },
  },
  lineRemove: {
    title: "Eliminar gasto",
    titleShort: "Eliminar",
    description: "Elimine una línea de un informe en borrador o rechazado.",
    success: {
      title: "Gasto eliminado",
      description: "Los totales del informe se han actualizado.",
    },
    widget: {
      chooseExpense: "Abre el informe y elige el gasto que quieres quitar.",
      consequence: "La línea se elimina y los totales se recalculan.",
      submit: "Eliminar línea",
    },
  },
  submit: {
    title: "Enviar para aprobación",
    titleShort: "Enviar",
    description:
      "Envíe el informe a su responsable. Las líneas quedan bloqueadas hasta que se apruebe o se rechace.",
    success: {
      title: "Informe enviado",
      description: "Su responsable lo verá en Pendientes de aprobar.",
    },
    widget: {
      consequence:
        "El informe pasa a su responsable. No podrá cambiar las líneas salvo que se rechace.",
      submit: "Enviar",
    },
  },
  approve: {
    title: "Aprobar informe",
    titleShort: "Aprobar",
    description:
      "Apruebe un informe enviado. Solo pueden hacerlo el responsable del empleado, un propietario o un administrador, nunca el propio empleado.",
    success: {
      title: "Informe aprobado",
      description: "Contabilidad ya puede contabilizarlo.",
    },
    widget: {
      consequence:
        "Los importes quedan confirmados. A continuación, contabilidad registra el informe.",
      submit: "Aprobar",
    },
  },
  refuse: {
    title: "Rechazar informe",
    titleShort: "Rechazar",
    description:
      "Devuelva un informe enviado al empleado indicando el motivo. Podrá corregirlo y volver a enviarlo.",
    success: {
      title: "Informe rechazado",
      description: "El empleado ve el motivo y puede corregir el informe.",
    },
    widget: {
      consequence: "El informe vuelve al empleado con el motivo indicado.",
      submit: "Rechazar",
    },
  },
  post: {
    title: "Contabilizar",
    titleShort: "Contabilizar",
    description:
      "Contabilice un informe aprobado: gastos e IVA soportado al debe, empleado y tarjeta de empresa al haber.",
    success: {
      title: "Informe contabilizado",
      description: "El asiento contable se ha registrado.",
    },
    widget: {
      consequence:
        "Se registra un asiento cuadrado. Las líneas pagadas por el empleado pasan a ser una deuda con él.",
      companyPaidHint:
        "Algunas líneas las pagó la empresa. Elija la cuenta de tarjeta, banco o caja.",
      submit: "Contabilizar",
    },
  },
  reimburse: {
    title: "Reembolsar al empleado",
    titleShort: "Reembolsar",
    description:
      "Devuelva el dinero al empleado: la deuda con él se salda contra el banco.",
    success: {
      title: "Empleado reembolsado",
      description: "El informe queda cerrado.",
    },
    widget: {
      consequence:
        "Registra deuda con el empleado contra banco por el importe a reembolsar y cierra el informe.",
      submit: "Reembolsar",
    },
  },
  cancel: {
    title: "Cancelar informe",
    titleShort: "Cancelar",
    description:
      "Cancele un informe aún no contabilizado. Un informe contabilizado se corrige con un asiento de anulación.",
    success: {
      title: "Informe cancelado",
      description: "El informe sigue en la lista como cancelado.",
    },
    widget: {
      consequence: "El informe se cierra y no se contabiliza nada.",
      submit: "Cancelar informe",
    },
  },
  widget: {
    back: "Volver",
    loading: "Cargando informes de gastos…",
    retry: "Reintentar",
    noCompany: "Primero cree una empresa o únase a una.",
    newReport: "Nuevo informe",
    allReports: "Todos los informes",
    openReport: "Abrir informe",
    empty: "Todavía no hay informes de gastos.",
    reimbursementTitle: "Reembolsos a empleados",
    useBillsHint:
      "Registra los comprobantes y las facturas de las compras de tu empresa en Facturas de proveedores.",
    addEmployeeHint: "Da de alta a un empleado antes de tramitar un reembolso.",
    linkEmployeeHint:
      "Pide al administrador de tu empresa que vincule tu cuenta a un empleado activo para solicitar un reembolso.",
    recordBill: "Registrar una factura de proveedor",
    openEmployees: "Abrir Empleados",
    emptyHint: "Abra un informe, añada los tickets y envíelo.",
    nothingToApprove: "No hay nada pendiente de su aprobación.",
    nothingToPost: "No hay informes aprobados pendientes de contabilizar.",
    nothingToReimburse: "No hay reembolsos pendientes.",
    select: "Abrir informe",
    edit: "Editar",
    addLine: "Añadir gasto",
    removeLine: "Eliminar",
    submit: "Enviar",
    approve: "Aprobar",
    refuse: "Rechazar",
    post: "Contabilizar",
    reimburse: "Reembolsar",
    cancel: "Cancelar informe",
    openJournal: "Asiento contable",
    openPayment: "Asiento de pago",
    openEmployee: "Empleado",
    details: "Informe",
    amounts: "Importes",
    accounting: "Contabilidad",
    noLines: "Todavía no hay gastos. Añada el primer ticket.",
    noValue: "Sin definir",
    colDate: "Fecha",
    colDescription: "Concepto",
    colAccount: "Cuenta",
    colPaidBy: "Pagado por",
    colTax: "IVA",
    colAmount: "Importe",
    refusedTitle: "Rechazado",
    receiptsMissing: "Adjunte al menos un ticket antes de enviar.",
    blocked: "Este paso no es posible ahora para este informe.",
  },
  errors: {
    validation: {
      title: "Revise los datos",
      description: "Faltan campos o alguno no es válido.",
    },
    network: {
      title: "Problema de conexión",
      description: "No se pudo conectar con el servidor. Inténtelo de nuevo.",
    },
    unauthorized: {
      title: "Inicie sesión",
      description: "Inicie sesión para trabajar con informes de gastos.",
    },
    forbidden: {
      title: "No permitido",
      description: "Su rol en la empresa no lo permite.",
    },
    notFound: {
      title: "No encontrado",
      description: "Este informe de gastos no existe o no tiene acceso a él.",
    },
    server: {
      title: "Error del servidor",
      description: "Algo ha fallado por nuestra parte. Inténtelo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Ha ocurrido algo inesperado. Inténtelo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarde o descarte primero los cambios.",
    },
    conflict: {
      title: "Ahora no es posible",
      description:
        "El informe ha cambiado mientras tanto. Recargue e inténtelo de nuevo.",
    },
    notSelfService: "Solo puede gestionar sus propios informes de gastos.",
    selfApproval: "No puede aprobar ni rechazar su propio informe de gastos.",
    notApprover:
      "Solo el responsable del empleado, un propietario o un administrador pueden decidir sobre este informe.",
    notFinance:
      "Solo un propietario, un administrador o un contable pueden hacer esto.",
    wrongStatus:
      "El informe está en estado {{status}}. Este paso no es posible ahora.",
    notEditable:
      "Las líneas solo se pueden cambiar si el informe está en borrador o rechazado.",
    noLines: "Añada primero al menos un gasto.",
    receiptMissing: "Adjunte al menos un ticket antes de enviar.",
    refuseReason: "Indique por qué rechaza el informe.",
    noEmployee:
      "Elija al empleado que hizo el gasto. Para presentar los suyos, un administrador debe vincular su cuenta en Empleados.",
    employeeInvalid: "Este empleado no trabaja para la empresa.",
    accountInvalid: "Elija una cuenta de gasto activa de esta empresa.",
    dimensionInvalid: "Elija una dimensión activa de esta empresa.",
    projectInvalid: "Elija un proyecto de esta empresa.",
    lineNotFound: "Esta línea no pertenece al informe.",
    companyPaidAccountRequired:
      "Algunas líneas las pagó la empresa. Elija la cuenta de tarjeta, banco o caja con la que se pagaron.",
    companyPaidAccountInvalid:
      "Elija una cuenta bancaria, de caja o de deuda a corto plazo de esta empresa.",
    employeePayableMissing:
      'No hay cuenta para deudas con empleados. Cree una cuenta de pasivo con el subtipo "Gastos a reembolsar a empleados" (EMPLOYEE_PAYABLE) o asígnelo a una cuenta existente.',
    postingReversed:
      "El asiento de este informe se anuló. Vuelve a contabilizarlo antes de pagarlo.",
    paidBeforePosting:
      "La fecha de pago es anterior a la fecha de contabilización {{date}}. Elige el {{date}} o una fecha posterior.",
    periodClosed:
      "No hay ningún periodo contable abierto para el {{date}}. Abra el periodo o elija otra fecha.",
    posting:
      "No se pudo registrar el asiento contable. Revise las cuentas y, si es en moneda extranjera, el tipo de cambio.",
    nothingToReimburse:
      "Nada que reembolsar: la empresa pagó todas las líneas.",
    bankAccountInvalid:
      "Elija una cuenta bancaria o de caja activa de esta empresa.",
  },
};
