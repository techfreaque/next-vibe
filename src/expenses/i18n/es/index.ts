import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    openRepaymentsByEmployee: "Pendiente por empleado",
    openRepaymentsTotal: "Pendiente de pagar a empleados",
  },
  category: "Gastos y viajes",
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
      openRepayments: "Pendiente de devolver",
      all: "Todos los informes",
      mine: "Mis informes",
      toApprove: "Pendiente de ti",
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
        "¿Quién adelantó el dinero? Deja el campo vacío si presentas el informe a tu nombre.",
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
    openAmount: "Por devolver",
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
      "Crea un informe de gastos a tu nombre. Si eres propietario, administrador o contable, puedes crearlo para un empleado.",
    success: {
      title: "Informe creado",
      description: "Añade los gastos y adjunta los justificantes.",
    },
    widget: {
      send: "Enviar para aprobación",
      receiptRequired: "Añade una foto o un PDF del recibo.",
      forWhom: "¿Quién pagó?",
      forMe: "Yo",
      receipt: "Justificante",
      more: "Más",
      titleHelp: "Indica qué pagaste.",
      amountHelp: "Introduce un importe de al menos 0,01.",
      taxHelp: "Indica un tipo de impuesto entre el 0 y el 100 %.",
      receiptTooLarge: "Elige un archivo más pequeño.",
      receiptUnreadable: "Elige una foto legible o un PDF.",
      savedAmount: "Borrador de {{amount}} guardado",
      trip: "Viaje de trabajo",
      saveReceipt: "Guardar el recibo",
      savedForTrip:
        "El recibo queda guardado con el viaje. Se paga junto con las dietas cuando liquides el viaje.",
      savedReady:
        "El justificante está adjunto. Ya puedes enviar el gasto para que lo aprueben.",
      savedNeedsAmount:
        "El justificante está adjunto. Añade el importe antes de enviar el gasto.",
      savedNeedsReceipt: "Adjunta el justificante antes de enviar el gasto.",
      submit: "Guardar borrador",
      tripTitle: "Añadir un recibo al viaje",
    },
  },
  list: {
    title: "Informes de gastos",
    titleShort: "Informes de gastos",
    description:
      "Consulta tus informes, los que esperan tu aprobación y los que quedan por contabilizar o reembolsar.",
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
      "Cambia el título o la moneda mientras el informe esté en borrador.",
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
      "Añade un justificante e indica la fecha, el concepto, el importe con IVA, el tipo de IVA y quién pagó.",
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
    description: "Elimina un gasto de un informe en borrador o rechazado.",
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
      "Envía el informe a tu responsable. Los gastos quedan bloqueados hasta que lo apruebe o lo rechace.",
    success: {
      title: "Informe enviado",
      description: "Tu gasto está pendiente de aprobación.",
    },
    widget: {
      consequence:
        "Envía el gasto para que lo revisen. Si te lo devuelven, podrás corregirlo.",
      submit: "Enviar",
    },
  },
  approve: {
    title: "Aprobar informe",
    titleShort: "Aprobar",
    description:
      "Aprueba un informe enviado si eres el responsable del empleado, propietario o administrador. Nadie puede aprobar su propio informe.",
    success: {
      title: "Informe aprobado",
      description: "Contabilidad ya puede contabilizarlo.",
    },
    widget: {
      approvedFor: "Aprobado: {{amount}} para {{name}}.",
      consequence:
        "Los importes quedan confirmados. A continuación, contabilidad registra el informe.",
      submit: "Aprobar",
    },
  },
  refuse: {
    title: "Rechazar informe",
    titleShort: "Rechazar",
    description:
      "Devuelve el informe al empleado e indica por qué. Podrá corregirlo y volver a enviarlo.",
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
      "Contabiliza un informe aprobado. Los gastos y el IVA soportado van al debe. La deuda con el empleado y la tarjeta de empresa van al haber.",
    success: {
      title: "Informe contabilizado",
      description: "El asiento contable se ha registrado.",
    },
    widget: {
      consequence:
        "Se registra un asiento cuadrado. Las líneas pagadas por el empleado pasan a ser una deuda con él.",
      companyPaidHint:
        "La empresa pagó algunos gastos. Elige la cuenta de tarjeta, banco o caja.",
      submit: "Contabilizar",
    },
  },
  reimburse: {
    title: "Reembolsar al empleado",
    titleShort: "Reembolsar",
    description:
      "Reembolsa al empleado y salda la deuda con cargo a la cuenta bancaria.",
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
      "Cancela un informe que aún no se haya contabilizado. Si ya está contabilizado, corrígelo con un asiento de anulación.",
    success: {
      title: "Informe cancelado",
      description: "El informe sigue en la lista como cancelado.",
    },
    widget: {
      consequence: "El informe se cierra y no se contabiliza nada.",
      submit: "Cancelar informe",
    },
  },
  repayment: {
    mark: "Marcar como pagado",
    explain:
      "Marca el importe cuando lo hayas pagado. Se guardará la fecha del pago. Puedes anotarlo en los libros por separado.",
    marked: "Marcado como pagado",
    markedDescription: "Se ha anotado el pago.",
    markedAmount:
      "Se ha marcado como pagado el importe de {{amount}} para {{name}}.",
    changed:
      "El importe pendiente ha cambiado. Vuelve a abrir la lista y comprueba el importe.",
    book: "Anotar el pago en los libros",
  },
  widget: {
    unnamedApprover:
      "Puede revisar este gasto alguien con permiso para aprobarlo. Pregunta en tu empresa quién se encarga.",
    approvers: "¿Quién puede aprobar el gasto?",
    approverNames: "Pueden aprobar este gasto: {{names}}.",
    noApprover:
      "De momento nadie más puede aprobar este gasto. Pide a la empresa que autorice a otra persona.",
    manageApprovers: "Gestionar el acceso de la empresa",
    approvalQueue:
      "Aquí ves los gastos que puedes aprobar. Los tuyos están en «{{mine}}».",
    back: "Volver",
    loading: "Cargando informes de gastos…",
    retry: "Reintentar",
    noCompany: "Primero crea una empresa o únete a una.",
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
    emptyHint: "Abre un informe, adjunta los justificantes y envíalo.",
    nothingToApprove: "No hay informes pendientes de tu aprobación.",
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
    noLines: "Todavía no hay gastos. Añade el primer justificante.",
    noValue: "Sin definir",
    colDate: "Fecha",
    colDescription: "Concepto",
    colAccount: "Cuenta",
    colPaidBy: "Pagado por",
    colTax: "IVA",
    colAmount: "Importe",
    refusedTitle: "Rechazado",
    receiptsMissing:
      "Adjunta al menos un justificante antes de enviar el informe.",
    blocked: "Este paso no es posible ahora para este informe.",
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Faltan campos o alguno no es válido.",
    },
    network: {
      title: "Problema de conexión",
      description: "No se pudo conectar con el servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para gestionar los informes de gastos.",
    },
    forbidden: {
      title: "No permitido",
      description: "Tu rol en la empresa no permite esta acción.",
    },
    notFound: {
      title: "No encontrado",
      description: "El informe no existe o no tienes acceso.",
    },
    server: {
      title: "Error del servidor",
      description: "Algo ha fallado por nuestra parte. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Ha ocurrido algo inesperado. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta primero tus cambios.",
    },
    conflict: {
      title: "Ahora no es posible",
      description:
        "El informe ha cambiado mientras tanto. Recarga la página e inténtalo de nuevo.",
    },
    notSelfService: "Solo puedes gestionar tus propios informes de gastos.",
    selfApproval: "No puedes aprobar ni rechazar tu propio informe de gastos.",
    notApprover:
      "Solo el responsable del empleado, un propietario o un administrador pueden decidir sobre este informe.",
    notFinance:
      "Solo un propietario, un administrador o un contable pueden hacer esto.",
    wrongStatus:
      "El informe está en estado {{status}}. Este paso no es posible ahora.",
    notEditable:
      "Las líneas solo se pueden cambiar si el informe está en borrador o rechazado.",
    noLines: "Añade primero al menos un gasto.",
    receiptMissing:
      "Adjunta al menos un justificante antes de enviar el informe.",
    refuseReason: "Indica por qué rechazas el informe.",
    noEmployee:
      "Elige al empleado que hizo el gasto. Para presentar tus propios gastos, un administrador debe vincular tu cuenta en «Empleados».",
    employeeInvalid: "Este empleado no trabaja para la empresa.",
    accountInvalid: "Elige una cuenta de gastos activa de esta empresa.",
    dimensionInvalid: "Elige una dimensión activa de esta empresa.",
    projectInvalid: "Elige un proyecto de esta empresa.",
    lineNotFound: "Esta línea no pertenece al informe.",
    companyPaidAccountRequired:
      "La empresa pagó algunos gastos. Elige la cuenta de tarjeta, banco o caja que se usó para pagarlos.",
    companyPaidAccountInvalid:
      "Elige una cuenta bancaria, de caja o de deuda a corto plazo de esta empresa.",
    employeePayableMissing:
      'No hay cuenta para deudas con empleados. Cree una cuenta de pasivo con el subtipo "Falta una cuenta para las deudas con empleados. Crea una cuenta de pasivo con el subtipo «Gastos a reembolsar a empleados» (EMPLOYEE_PAYABLE) o asígnalo a una cuenta existente." (EMPLOYEE_PAYABLE) o asígnelo a una cuenta existente.',
    postingReversed:
      "El asiento de este informe se anuló. Vuelve a contabilizarlo antes de pagarlo.",
    paidBeforePosting:
      "La fecha de pago es anterior a la fecha de contabilización {{date}}. Elige el {{date}} o una fecha posterior.",
    periodClosed:
      "No hay un periodo contable abierto para el {{date}}. Abre el periodo o elige otra fecha.",
    posting:
      "No se pudo registrar el asiento. Revisa las cuentas y, si usas otra moneda, el tipo de cambio.",
    nothingToReimburse:
      "Nada que reembolsar: la empresa pagó todas las líneas.",
    bankAccountInvalid:
      "Elige una cuenta bancaria o de caja activa de esta empresa.",
    tripCurrency:
      "Los recibos de este viaje van en {{currency}}. Indica el importe que te cobraron en {{currency}}.",
  },
  trip: {
    belongs: "Recibos del viaje a {{destination}}",
    sentTogether:
      "Esperan aquí hasta que se liquide el viaje. Entonces se suman las dietas y se envía todo junto.",
    open: "Abrir el viaje",
    back: "Volver al viaje",
    perDiem: "Dietas del viaje",
    mileage: "Kilometraje del coche propio",
  },
};
