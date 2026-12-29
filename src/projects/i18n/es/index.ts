import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Proyectos",
  tags: {
    projects: "Proyectos",
    project: "Proyecto",
    task: "Tareas",
    timesheet: "Partes de horas",
    invoicing: "Facturación",
  },
  enums: {
    projectStatus: {
      active: "Activo",
      onHold: "En pausa",
      done: "Terminado",
      cancelled: "Cancelado",
    },
    billingMode: {
      nonBillable: "No facturable",
      timeAndMaterials: "Por horas",
      fixedPrice: "Precio cerrado",
    },
    taskStatus: {
      backlog: "Backlog",
      todo: "Pendiente",
      inProgress: "En curso",
      review: "En revisión",
      waitingDeploy: "Esperando despliegue",
      waitingDecision: "Esperando decisión",
      done: "Hecha",
      cancelled: "Cancelada",
    },
    activityKind: {
      created: "Creación",
      comment: "Comentario",
      status: "Cambio de etapa",
      updated: "Edición",
    },
    inbox: {
      all: "Todas las tareas",
      newFromPeople: "Novedades de personas",
      open: "Tareas abiertas",
    },
    taskPriority: {
      normal: "Normal",
      high: "Alta",
      urgent: "Urgente",
    },
    scope: {
      all: "Todo el equipo",
      mine: "Los míos",
    },
    period: {
      all: "Desde el principio",
      thisWeek: "Esta semana",
      lastWeek: "Semana pasada",
      thisMonth: "Este mes",
    },
    billingState: {
      toInvoice: "Por facturar",
      invoiced: "Facturado",
      nonBillable: "No facturable",
    },
    invoiceGrouping: {
      perTask: "Una línea por tarea",
      perEmployee: "Una línea por empleado",
    },
    invoiceMode: {
      hours: "Horas registradas",
      milestone: "Hito de precio cerrado",
    },
  },
  fields: {
    companyId: {
      label: "Empresa",
      description: "La empresa a la que pertenece.",
    },
    search: {
      label: "Buscar",
      description: "Busque por nombre, código, cliente o descripción.",
      placeholder: "Buscar",
    },
    scope: {
      label: "De quién",
      description: "Los registros de todo el equipo, o solo los suyos.",
    },
    page: { label: "Página", description: "Número de página." },
    pageSize: { label: "Por página", description: "Filas por página." },
    projectId: {
      label: "Proyecto",
      description: "El proyecto.",
    },
    projectFilter: {
      description: "Mostrar solo este proyecto.",
    },
    employeeId: {
      label: "Empleado",
    },
    employeeFilter: {
      description: "Mostrar solo este empleado.",
    },
    partnerFilter: {
      description: "Mostrar solo los proyectos de este cliente.",
    },
    managerFilter: {
      description: "Mostrar solo los proyectos que dirige esta persona.",
    },
    name: {
      label: "Nombre",
      description: "Cómo se llama el proyecto.",
      placeholder: "Rediseño de la web",
    },
    code: {
      label: "Código",
      description: "Referencia corta, única en la empresa.",
      placeholder: "WEB-26",
    },
    partnerId: {
      label: "Cliente",
      description: "A quién se facturan las horas.",
    },
    managerEmployeeId: {
      label: "Jefe de proyecto",
      description: "El empleado responsable del proyecto.",
    },
    billingMode: {
      label: "Facturación",
      description:
        "Por horas factura el tiempo registrado a la tarifa por hora. Precio cerrado factura por hitos. No facturable deja el tiempo como interno.",
    },
    hourlyRate: {
      label: "Tarifa por hora",
      description: "Precio de venta por hora, sin impuestos.",
      placeholder: "90",
    },
    currency: {
      label: "Moneda",
      description: "Moneda de la tarifa y de las facturas.",
      placeholder: "Moneda de la empresa",
    },
    fixedPrice: {
      label: "Precio cerrado",
      description: "Precio acordado para todo el proyecto, sin impuestos.",
      placeholder: "12000",
    },
    budgetHours: {
      label: "Presupuesto (horas)",
      description: "Horas previstas para el proyecto.",
      placeholder: "120",
    },
    startDate: {
      label: "Inicio",
      description: "Primer día del proyecto.",
    },
    endDate: {
      label: "Fin",
      description: "Último día previsto.",
    },
    description: {
      label: "Descripción",
      description: "Alcance y notas para el equipo.",
      placeholder: "Qué entra en el alcance y qué no",
    },
    createDimension: {
      label: "Ver ingresos y costes de este proyecto en los informes",
      description:
        "Abre una dimensión analítica para el proyecto en contabilidad, para ver ingresos y costes por proyecto.",
    },
    status: {
      label: "Estado",
      description: "En qué punto está el proyecto.",
    },
    statusFilter: {
      description: "Mostrar solo los proyectos con este estado.",
    },
    closeStatus: {
      description:
        "Terminado si el trabajo se ha entregado, cancelado si se ha detenido.",
    },
    title: {
      label: "Tarea",
      description: "Qué hay que hacer.",
      placeholder: "Diseñar la página de inicio",
    },
    taskId: {
      label: "Tarea",
      description: "La tarea.",
    },
    taskDescription: {
      label: "Detalles",
      description: "Todo lo que necesita saber la persona asignada.",
      placeholder: "Criterios de aceptación, enlaces, notas",
    },
    parentId: {
      label: "Tarea principal",
      description: "Convierte esta tarea en subtarea de otra del proyecto.",
    },
    assigneeEmployeeId: {
      label: "Asignada a",
      description: "Quién hace el trabajo.",
    },
    priority: {
      label: "Prioridad",
      description: "Qué urgencia tiene la tarea.",
    },
    deadline: {
      label: "Fecha límite",
      description: "Día en que la tarea debe estar terminada.",
    },
    plannedHours: {
      label: "Horas previstas",
      description: "Horas que debería llevar esta tarea.",
      placeholder: "8",
    },
    taskStatus: {
      label: "Fase",
      description: "Columna del tablero kanban de la tarea.",
    },
    assigneeLabel: {
      label: "Asignada a (nombre)",
      description:
        "Una persona sin ficha de empleado, o un agente como un asistente de IA.",
      placeholder: "p. ej. Release bot",
    },
    tags: {
      label: "Etiquetas",
      description: "Agrupan tareas de varios proyectos: ERP, SEO, soporte.",
      placeholder: "Añadir etiqueta",
    },
    links: {
      label: "Enlaces",
      description:
        'Uno por línea: una URL, un commit o un número de ticket. Añada un nombre con "Nombre | enlace".',
      placeholder: "https://",
    },
    agent: {
      label: "Agente",
      description:
        "Nombre del agente de IA o script que hace el cambio. Déjelo vacío cuando actúa una persona: solo los cambios de personas aparecen en Novedades de personas.",
      placeholder: "p. ej. Release bot",
    },
    comment: {
      label: "Comentario",
      description:
        "Admite Markdown. Quien siga la tarea lo verá en el historial.",
      placeholder: "Escriba un comentario",
    },
    inbox: {
      label: "Mostrar",
      description:
        "Tareas abiertas, o las que una persona creó, cambió o comentó desde la última respuesta de un agente.",
    },
    tagFilter: {
      label: "Etiqueta",
      description: "Solo tareas con esta etiqueta.",
      placeholder: "ERP",
    },
    activitySince: {
      label: "Cambiadas desde",
      description:
        "Solo tareas creadas, cambiadas o comentadas después de este momento.",
    },
    taskStatusFilter: {
      description: "Mostrar solo las tareas en esta fase.",
    },
    moveStatus: {
      description:
        "Columna a la que pasa la tarea. Hecha registra la hora de finalización.",
    },
    sortOrder: {
      label: "Posición",
      description:
        "Posición en la columna, 0 es arriba del todo. Si se deja vacío, va al final.",
    },
    entryId: {
      label: "Registro de horas",
      description: "Las horas registradas.",
    },
    entryProject: {
      description: "Proyecto al que se dedicaron las horas.",
    },
    entryTask: {
      description: "Tarea a la que se dedicaron las horas, si la hay.",
    },
    entryEmployee: {
      empty: "Yo",
      description:
        "Quién trabajó. Si se deja vacío, usted. Los propietarios y administradores pueden registrar horas de cualquiera.",
    },
    entryDate: {
      label: "Fecha",
      updateDescription:
        "Deja el campo en blanco para conservar la fecha guardada.",
      description: "Día en que se hizo el trabajo. Si se deja vacío, hoy.",
    },
    hours: {
      label: "Horas",
      description:
        "Tiempo dedicado, por ejemplo 1,5 para 90 minutos. Máximo 24 por día.",
      placeholder: "1,5",
    },
    entryDescription: {
      label: "Trabajo realizado",
      description: "Qué se hizo. El cliente lo ve en la factura.",
      placeholder: "Wireframes de la página de inicio",
    },
    billable: {
      label: "Facturable",
      description: "Facturar estas horas al cliente.",
    },
    entryRate: {
      label: "Tarifa específica",
      description:
        "Tarifa por hora solo para estas horas. Si se deja vacío, se aplica la del proyecto.",
      placeholder: "110",
    },
    period: {
      label: "Periodo",
      description: "Mostrar las horas de este periodo.",
    },
    billingState: {
      label: "Facturación",
      description: "Por facturar, ya facturadas o no facturables.",
    },
    invoiceMode: {
      label: "Qué facturar",
      description:
        "Las horas registradas en proyectos por horas, un hito en proyectos de precio cerrado.",
    },
    upToDate: {
      label: "Horas hasta",
      description:
        "Facturar las horas registradas hasta este día, incluido. Si se deja vacío, todas.",
    },
    entryIds: {
      label: "Horas seleccionadas",
      description: "Facturar solo estos registros de horas.",
    },
    grouping: {
      label: "Líneas de factura",
      description: "Una línea por tarea o una línea por empleado.",
    },
    taxRate: {
      label: "Tipo de IVA",
      description:
        "En decimales, 0.21 para el 21 %. Si se deja vacío, se aplica el tipo general de su país, o 0 si su actividad está exenta de IVA.",
      placeholder: "0.21",
    },
    milestoneAmount: {
      label: "Importe",
      description: "Importe de este hito, sin impuestos.",
    },
    milestoneDescription: {
      label: "Hito",
      description: "Qué paga el cliente con esta factura.",
      placeholder: "Diseño aprobado",
    },
  },
  response: {
    customFilters: "Filtros de campos propios",
    custom: "Campos propios",
    customFields: "Definiciones de campos propios",
    id: "ID",
    total: "Total",
    currentPage: "Página",
    pageSizeApplied: "Por página",
    pageCount: "Páginas",
    selectedCompanyId: "Empresa",
    canWrite: "Puede editar",
    canInvoice: "Puede facturar",
    canChange: "Puede cambiar",
    project: "Proyecto",
    task: "Tarea",
    entry: "Registro de horas",
    invoice: "Factura",
    dimensionId: "Centro de coste",
    hoursLogged: "Horas registradas",
    billableHours: "Horas facturables",
    toInvoiceHours: "Horas por facturar",
    toInvoiceAmount: "Pendiente de facturar",
    invoicedHours: "Horas facturadas",
    invoicedAmount: "Facturado",
    tasksOpen: "Tareas abiertas",
    tasksTotal: "Tareas",
    loggedHours: "Registradas",
    completedAt: "Terminada el",
    profitability: "Rentabilidad",
    revenue: "Facturado (base imponible)",
    cost: "Coste de personal",
    margin: "Margen",
    costUnknownHours: "Horas sin coste",
    invoiceId: "Factura",
    invoiceNumber: "N.º de factura",
    invoiceStatus: "Estado de la factura",
    invoiceTotal: "Total",
    createdAt: "Creada el",
    entryCount: "Registros de horas",
    lineCount: "Líneas de factura",
    netAmount: "Base imponible",
    taxAmount: "IVA",
    totalHours: "Total de horas",
    periodStart: "Inicio del periodo",
    activityId: "Comentario",
    statusCounts: "Tareas por etapa",
    newFromPeople: "Novedades de personas",
    lastActivityAt: "Último cambio",
    linkTarget: "Enlace",
    linkLabel: "Nombre",
    createdBy: "Creada por",
    updatedAt: "Cambiada",
    activityKind: "Tipo",
    fromStatus: "De",
    toStatus: "A",
    changedFields: "Campos cambiados",
    author: "Autor",
    deletedId: "Eliminado",
  },
  errors: {
    validation: {
      title: "Revise los datos",
      description: "Faltan campos o alguno no es válido.",
    },
    network: {
      title: "Sin conexión",
      description: "No se pudo contactar con el servidor. Inténtelo de nuevo.",
    },
    unauthorized: {
      title: "Inicie sesión",
      description: "Inicie sesión para trabajar con proyectos.",
    },
    forbidden: {
      title: "No permitido",
      description: "Su rol en esta empresa no lo permite.",
    },
    notFound: {
      title: "No encontrado",
      description: "Este registro no existe o pertenece a otra empresa.",
    },
    server: {
      title: "Error del servidor",
      description: "Algo ha fallado por nuestra parte. Inténtelo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Algo ha salido mal. Inténtelo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarde o descarte primero sus cambios.",
    },
    conflict: {
      title: "Ahora no es posible",
      description: "El registro ha cambiado o entra en conflicto con otro.",
    },
    nameRequired: "Introduzca un nombre.",
    titleRequired: "Introduzca un título.",
    invalidDates: "La fecha de fin es anterior a la de inicio.",
    unknownPartner: "Elija un contacto de esta empresa.",
    unknownEmployee: "Elija un empleado de esta empresa.",
    unknownProject: "Elija un proyecto de esta empresa.",
    unknownTask: "Elija una tarea de este proyecto.",
    unknownParentTask: "La tarea principal debe ser del mismo proyecto.",
    taskCycle:
      "Una tarea no puede depender de sí misma ni de una de sus subtareas.",
    duplicateCode: "El código {{code}} ya lo usa {{name}}.",
    hoursToInvoice:
      "Hay {{hours}} horas facturables sin facturar. Factúrelas o márquelas como no facturables antes.",
    noLinkedEmployee:
      "Su usuario no está vinculado a ningún empleado. Pida a un administrador que lo vincule en Empleados, o elija el empleado.",
    employeeInactive: "{{name}} está archivado.",
    rateManagersOnly:
      "Solo los propietarios, los administradores y el responsable del proyecto pueden fijar una tarifa por hora en las horas. Déjalo vacío para usar la tarifa del proyecto.",
    projectClosed:
      "{{name}} está cerrado. Vuelva a abrirlo para registrar horas.",
    dayFull:
      "El {{date}} ya tiene {{logged}} horas. Caben como máximo {{left}} más en el día.",
    entryInvoiced:
      "Estas horas están en la factura {{invoice}}. Anule esa factura para modificarlas.",
    noPartner: "Asigne primero un cliente al proyecto.",
    notBillable: "Este proyecto no se factura.",
    fixedPriceUseMilestone:
      "Es un proyecto de precio cerrado. Facture un hito en lugar de horas.",
    milestoneNeedsFixedPrice:
      "Los hitos son para proyectos de precio cerrado. Facture las horas registradas.",
    milestoneRequired: "Indique el hito y su importe.",
    nothingToInvoice: "No quedan horas facturables por facturar.",
    selectionNotBillable:
      "Algunas horas seleccionadas ya están facturadas, no son facturables o son de otro proyecto.",
    noRate:
      "Indique primero una tarifa por hora en el proyecto o en las horas.",
    alreadyInvoiced:
      "Otra persona ha facturado parte de estas horas al mismo tiempo. Su borrador se ha anulado. Recargue la página e inténtelo de nuevo.",
  },
  projectCreate: {
    title: "Nuevo proyecto",
    titleShort: "Nuevo proyecto",
    description: "Abra un proyecto para un cliente y decida cómo se factura.",
    success: {
      title: "Proyecto creado",
      description: "Añada tareas y empiece a registrar horas.",
    },
  },
  projectList: {
    title: "Proyectos",
    titleShort: "Proyectos",
    description:
      "Todos los proyectos con cliente, jefe de proyecto, horas frente al presupuesto e importe pendiente de facturar.",
    success: {
      title: "Proyectos cargados",
      description: "La lista de proyectos está al día.",
    },
  },
  projectGet: {
    title: "Proyecto",
    titleShort: "Proyecto",
    description:
      "Un proyecto en detalle: tareas abiertas, horas frente al presupuesto, lo pendiente de facturar y, para propietarios, administradores y contables, el margen.",
    success: {
      title: "Proyecto cargado",
      description: "El proyecto está al día.",
    },
  },
  projectUpdate: {
    title: "Editar proyecto",
    titleShort: "Editar proyecto",
    description:
      "Cambie el cliente, el jefe de proyecto, la facturación, el presupuesto o las fechas.",
    success: {
      title: "Proyecto guardado",
      description: "Los cambios se han guardado.",
    },
  },
  projectArchive: {
    title: "Cerrar proyecto",
    titleShort: "Cerrar proyecto",
    description:
      "Marque un proyecto como terminado o cancelado. Antes hay que facturar las horas pendientes.",
    success: {
      title: "Proyecto cerrado",
      description: "Ya no se pueden registrar horas en él.",
    },
    widget: {
      consequence:
        "Nadie puede registrar horas en un proyecto cerrado. Puede reabrirlo cambiando su estado.",
    },
  },
  projectInvoice: {
    title: "Facturar proyecto",
    titleShort: "Facturar",
    description:
      "Convierta las horas facturables en un borrador de factura para el cliente, o facture un hito de precio cerrado.",
    success: {
      title: "Borrador de factura creado",
      description:
        "Revise el borrador y envíelo. Si lo anula, las horas vuelven a ser facturables.",
    },
    widget: {
      hoursHint:
        "Todas las horas facturables pendientes van a un único borrador, a la tarifa de las horas o a la del proyecto. Después quedan marcadas como facturadas.",
      milestoneHint:
        "Crea un borrador de factura con una sola línea para el hito. Las horas registradas no cambian.",
    },
  },
  taskComment: {
    title: "Comentar tarea",
    titleShort: "Comentar",
    description:
      "Añade un comentario al historial de la tarea. Si elige una etapa, la mueve en el mismo paso.",
    success: {
      title: "Comentario publicado",
      description: "El comentario está en el historial de la tarea.",
    },
  },
  taskCreate: {
    title: "Nueva tarea",
    titleShort: "Nueva tarea",
    description: "Añada una tarea a un proyecto.",
    success: {
      title: "Tarea creada",
      description: "Aparece en el tablero del proyecto.",
    },
  },
  taskList: {
    title: "Tareas",
    titleShort: "Tareas",
    description:
      "Tareas por fase en un tablero, en un calendario por fecha límite, o solo las suyas.",
    success: {
      title: "Tareas cargadas",
      description: "La lista de tareas está al día.",
    },
  },
  taskGet: {
    title: "Tarea",
    titleShort: "Tarea",
    description:
      "Una tarea con la persona asignada, la fecha límite, las horas y las subtareas.",
    success: {
      title: "Tarea cargada",
      description: "La tarea está al día.",
    },
  },
  taskUpdate: {
    expectedUpdatedAt:
      "Usa la fecha y hora de la última actualización para rechazar cambios basados en una versión anterior.",
    title: "Editar tarea",
    titleShort: "Editar tarea",
    description:
      "Cambie el título, la persona asignada, la fecha límite o las horas previstas.",
    success: {
      title: "Tarea guardada",
      description: "Los cambios se han guardado.",
    },
  },
  taskMove: {
    title: "Mover tarea",
    titleShort: "Mover",
    description:
      "Pase una tarea a otra fase del tablero. Hecha registra cuándo se terminó.",
    success: {
      title: "Tarea movida",
      description: "El tablero está al día.",
    },
  },
  timesheetCreate: {
    title: "Registrar horas",
    titleShort: "Registrar horas",
    description: "Apunte las horas trabajadas en un proyecto.",
    success: {
      title: "Horas registradas",
      description: "Cuentan para el presupuesto y la facturación del proyecto.",
    },
  },
  timesheetList: {
    title: "Partes de horas",
    titleShort: "Partes de horas",
    description:
      "Horas registradas por proyecto y empleado: esta semana, las suyas o las pendientes de facturar.",
    success: {
      title: "Horas cargadas",
      description: "El parte de horas está al día.",
    },
  },
  timesheetUpdate: {
    title: "Corregir horas",
    titleShort: "Corregir horas",
    description:
      "Corrija la fecha, las horas o la descripción. Las horas facturadas están bloqueadas.",
    success: {
      title: "Horas corregidas",
      description: "El cambio se ha guardado.",
    },
  },
  timesheetDelete: {
    title: "Eliminar horas",
    titleShort: "Eliminar horas",
    description:
      "Elimine horas registradas por error. Las horas facturadas están bloqueadas.",
    success: {
      title: "Horas eliminadas",
      description: "Ya no cuentan para el proyecto.",
    },
    widget: {
      consequence: "Las horas se eliminan definitivamente.",
    },
  },
  widget: {
    back: "Volver",
    save: "Guardar",
    edit: "Editar",
    delete: "Eliminar",
    move: "Mover",
    retry: "Reintentar",
    loading: "Cargando",
    count: "{{shown}} de {{total}}",
    hours: "{{hours}} h",
    hoursOfBudget: "{{logged}} de {{budget}}",
    amountForHours: "{{amount}} por {{hours}}",
    openOfTotal: "{{open}} de {{total}}",
    hoursInEntries: "{{hours}} en {{entries}} registros",
    totalHoursIn: "{{hours}} en {{entries}} registros",
    loggedOn: "{{hours}} el {{date}}",
    billedOn: "Facturado en {{invoice}}",
    costUnknown: "{{hours}} sin coste por hora en la ficha del empleado",
    movedTo: "La tarea está ahora en {{status}}.",
    moveTo: "Pasar a {{status}}",
    newProject: "Nuevo proyecto",
    newTask: "Nueva tarea",
    logTime: "Registrar horas",
    createInvoice: "Crear factura",
    closeProject: "Cerrar proyecto",
    cancelTask: "Cancelar tarea",
    reopen: "Reabrir",
    openProject: "Abrir proyecto",
    openTask: "Abrir tarea",
    openTasks: "Ver tareas",
    openTimesheets: "Ver partes de horas",
    openInvoice: "Abrir factura",
    tasks: "Tareas",
    timesheets: "Partes de horas",
    subtasks: "Subtareas",
    noTask: "Trabajo general",
    noInvoices: "Todavía no hay facturas.",
    myProjects: "Mis proyectos",
    myTasks: "Mis tareas",
    myTime: "Mis horas",
    weekGrid: "Vista semanal",
    employeeAndProject: "Empleado y proyecto",
    sectionProject: "Proyecto",
    sectionBilling: "Facturación",
    notInvoicedYet: "Faltan aquí {{amount}} que aún no se han facturado.",
    sectionMore: "Más datos",
    sectionPlanning: "Planificación",
    sectionInvoices: "Facturas",
    sectionInvoice: "Factura",
    sectionTask: "Tarea",
    sectionTime: "Horas",
    postComment: "Publicar comentario",
    quickAdd: "Añadir tarea",
    quickAddPlaceholder: "Nueva tarea: escriba un título y pulse Intro",
    quickAddHint:
      "Las palabras con # se convierten en etiquetas. La tarea va al proyecto y la etapa filtrados, si no a Pendiente.",
    addSubtask: "Añadir subtarea",
    agentAuthor: "{{name}} (agente)",
    someone: "Alguien",
    activityComment: "{{author}} comentó",
    activityStatus: "{{author}} la movió de {{from}} a {{to}}",
    activityUpdated: "{{author}} cambió: {{fields}}",
    activityCreated: "{{author}} creó la tarea",
    activityLog: "Historial",
    noActivity: "Todavía no hay movimientos.",
    commentPlaceholder:
      "Escriba un comentario. Admite Markdown, Ctrl+Intro lo publica.",
    sectionHistory: "Historial",
    noValue: "Sin definir",
    emptyProjects: "Todavía no hay proyectos",
    emptyProjectsHint:
      "Cree un proyecto para un cliente para planificar tareas y registrar horas.",
    emptyTasks: "No hay tareas aquí",
    emptyTasksHint: "Las tareas pertenecen a un proyecto.",
    emptyTimesheets: "No hay horas registradas",
    emptyTimesheetsHint: "Registre horas en un proyecto o cambie el periodo.",
  },
};
