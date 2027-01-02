import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    revenue: "Facturado en proyectos",
    margin: "Margen de los proyectos",
    cost: "Coste de personal en proyectos",
    amountToInvoice: "Trabajo de proyectos por facturar",
  },
  category: "Proyectos",
  tags: {
    projects: "Proyectos",
    project: "Proyecto",
    task: "Tareas",
    timesheet: "Partes de horas",
    invoicing: "Facturación",
  },
  enums: {
    planClash: {
      off: "Ausente",
      holiday: "Festivo",
      notScheduled: "Sin turno",
      trip: "De viaje de trabajo",
      doubleBooked: "Reservado dos veces",
    },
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
      backlog: "Más adelante",
      todo: "Pendiente",
      inProgress: "En curso",
      review: "Por revisar",
      waitingDeploy: "Pendiente de entrega",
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
      overdue: "Vencidas",
      all: "Todas las tareas",
      newFromPeople: "Novedades del equipo",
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
  plan: {
    week: {
      title: "Plan semanal",
      description: "Quién trabaja dónde, día a día.",
      success: {
        title: "Cargado",
        description: "El plan está al día.",
      },
    },
    add: {
      title: "Planificar trabajo",
      description:
        "Asigna una o varias personas a un proyecto, para uno o varios días.",
      submit: "Planificar",
      success: {
        title: "Trabajo planificado",
        description: "Ya está en el plan semanal.",
      },
    },
    update: {
      title: "Cambiar trabajo",
      description: "Muévalo a otro día, hora o persona.",
      success: {
        title: "Trabajo cambiado",
        description: "El plan semanal muestra los nuevos datos.",
      },
    },
    delete: {
      title: "Quitar trabajo",
      description:
        "Quita a esta persona del trabajo ese día. Las horas registradas se conservan.",
      success: {
        title: "Trabajo quitado",
        description: "Ya no está en el plan semanal.",
      },
    },
    copy: {
      title: "Copiar semana",
      description: "Lleve los trabajos de una semana a otra, día por día.",
      submit: "Copiar semana",
      submitMove: "Mover semana",
      success: {
        title: "Semana lista",
        description: "Los trabajos ya están en la otra semana.",
      },
    },
    fields: {
      startTime:
        "Cuándo empieza el trabajo. Vacío: el último horario de este proyecto o, si no, el habitual de la persona.",
      endTime: "Cuándo termina. Vacío: igual que el inicio.",
      project: "Para qué proyecto es el trabajo.",
      task: "Una tarea de ese proyecto, si ayuda.",
      person: "Quién hace el trabajo.",
      assignmentId: "Trabajo planificado",
      week: {
        label: "Semana",
        description: "Cualquier día de la semana. Sin elegir: esta semana.",
      },
      date: {
        label: "Día",
        description: "El día del trabajo.",
      },
      fromDate: {
        label: "Desde",
        description: "El primer día del trabajo.",
      },
      toDate: {
        label: "Hasta",
        description:
          "El último día. Vacío: un solo día. Los días libres y festivos intermedios se omiten.",
      },
      note: {
        label: "Nota",
        description:
          "Lo que la persona debe saber, por ejemplo sobre la llave o el material.",
      },
      people: {
        label: "Quién",
        description: "Elija al menos una persona.",
      },
      fromWeek: {
        label: "De la semana",
        description: "Cualquier día de la semana de origen.",
      },
      toWeek: {
        label: "A la semana",
        description: "Cualquier día de la semana de destino.",
      },
      move: {
        label: "Mover en vez de copiar",
        description: "Los trabajos salen de la semana anterior.",
      },
    },
    response: {
      skipped: "Omitidos",
      clashCount: "Trabajos con conflicto",
      people: "Personas",
      assignments: "Trabajos",
      alreadyPlanned: "Ya planificados",
      copied: "Trabajos copiados",
    },
    widget: {
      timesHint:
        "Sin horas se usa el último horario de este proyecto o, si no, el habitual de la persona.",
      nothingPlanned: "No se planificó nada",
      planFor: "Planificar un trabajo para {{name}} el {{day}}",
      jobs: "Trabajos: {{count}}",
      clashes: "Con conflicto: {{count}}",
      myWeek: "Mi semana",
      team: "Todos",
      noEmployeeRecord:
        "Su usuario no está vinculado a un empleado, así que no tiene semana propia.",
      noEmployees: "Aún no hay empleados.",
      loading: "Cargando la semana",
      projectFirst: "Elija primero un proyecto.",
      alreadyPlanned: "Ya estaban planificados: {{count}}",
      moved: "Movidos: {{count}}",
      copied: "Copiados: {{count}}",
      showWeek: "Ver esa semana",
    },
    errors: {
      range: "El último día es anterior al primero.",
      rangeTooLong: "Como máximo {{days}} días de una vez.",
      projectCancelled: "Este proyecto está cancelado.",
      taskOfProject: "Esa tarea es de otro proyecto.",
      employee: "Esa persona no es un empleado activo de esta empresa.",
      alreadyPlanned: "Esa persona ya tiene ese trabajo a esa hora.",
      sameWeek: "Elija dos semanas distintas.",
    },
  },
  fields: {
    startTime: {
      label: "Inicio",
      description:
        "Cuándo empezó el trabajo. Con inicio y fin, las horas se calculan solas.",
    },
    endTime: {
      label: "Fin",
      description:
        "Cuándo terminó el trabajo. Un fin anterior al inicio es del día siguiente.",
    },
    breakMinutes: {
      label: "Pausa (minutos)",
      description: "Pausa no pagada entre el inicio y el fin.",
    },
    companyId: {
      label: "Empresa",
      description: "La empresa a la que pertenece.",
    },
    search: {
      label: "Buscar",
      description: "Busca por nombre, código, cliente o descripción.",
      placeholder: "Buscar",
    },
    scope: {
      label: "De quién",
      description: "Los registros de todo el equipo o solo los tuyos.",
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
        'Pon una URL, un commit o un número de ticket por línea. Para ponerle un nombre, usa "Nombre | enlace".',
      placeholder: "https://",
    },
    agent: {
      label: "Agente",
      description:
        "Nombre del agente de IA o script que hace el cambio. Si lo hace una persona, deja el campo vacío. Solo esos cambios aparecen en Novedades de personas.",
      placeholder: "p. ej. Release bot",
    },
    comment: {
      label: "Comentario",
      description:
        "Admite Markdown. Quien siga la tarea lo verá en el historial.",
      placeholder: "Escribe un comentario",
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
        "Quién trabajó. Si lo dejas vacío, las horas se registran a tu nombre. Los propietarios y administradores pueden registrar horas de cualquier persona.",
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
      description:
        "Si agrupas por tarea, en las entradas sin tarea se muestra la actividad en la factura.",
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
    fromDate: { label: "Horas desde" },
    upToDate: {
      label: "Horas hasta",
      description: "Incluye las entradas hasta esta fecha, inclusive.",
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
        "Escribe el tipo en porcentaje, por ejemplo, 19 para el 19 %. Si lo dejas vacío, se aplica el tipo habitual de tu empresa.",
      placeholder: "p. ej., 19",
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
  figures: {
    title: "Cifras de proyectos",
    description:
      "Tareas, horas, importes por facturar y lo que aporta cada proyecto.",
    range: "Periodo",
    overdueTasks: "Tareas atrasadas",
    invoicedHoursAmount: "Facturado por horas",
    invoicedHoursHint:
      "Importe neto de las líneas de factura por horas registradas, incluidos los borradores.",
    revenueHint:
      "Facturas abiertas y pagadas menos abonos, en la moneda de la empresa.",
    marginHint:
      "Facturado neto menos coste de personal, en la moneda de la empresa.",
    byProject: "Proyectos en cifras",
    hoursWithoutCost: "{{hours}} h no tienen coste conocido y no se incluyen.",
    documentsWithoutRate:
      "Documentos sin tipo de cambio, no incluidos: {{count}}.",
  },
  response: {
    workingTimeNotes: "Revisa la jornada",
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
    periodEnd: "Fin del periodo",
    billedPeriod: "Periodo facturado",
    activityId: "Comentario",
    statusCounts: "Tareas por etapa",
    newFromPeople: "Novedades del equipo",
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
    hoursOrTimes: "Indica las horas, o el inicio y el fin.",
    breakWithoutTimes: "Una pausa necesita inicio y fin.",
    startAndEnd: "Indica inicio y fin, o ninguno.",
    noTimeWorked: "Tras la pausa no queda tiempo trabajado.",
    hoursDiffer:
      "Inicio, fin y pausa suman {{hours}} horas, no {{given}}. Cambia el horario o deja las horas vacías.",
    timesOverlap:
      "Se solapa con el trabajo del {{date}} de {{start}} a {{end}}.",
    validation: {
      title: "Revisa los datos",
      description: "Faltan campos o alguno no es válido.",
    },
    network: {
      title: "Sin conexión",
      description: "No se pudo conectar con el servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para trabajar con proyectos.",
    },
    forbidden: {
      title: "No permitido",
      description: "Tu rol en esta empresa no permite esta acción.",
    },
    notFound: {
      title: "No encontrado",
      description: "Este registro no existe o pertenece a otra empresa.",
    },
    server: {
      title: "Error del servidor",
      description: "Ha fallado algo de nuestro lado. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Algo ha salido mal. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta primero tus cambios.",
    },
    conflict: {
      title: "Ahora no es posible",
      description: "El registro ha cambiado o entra en conflicto con otro.",
    },
    nameRequired: "Ponle un nombre a tu proyecto.",
    titleRequired: "Pon un título.",
    invalidDates: "La fecha de fin es anterior a la de inicio.",
    unknownPartner: "Elige un contacto de esta empresa.",
    unknownEmployee: "Elige a una persona de esta empresa.",
    unknownProject: "Elige un proyecto de esta empresa.",
    unknownTask: "Elige una tarea de este proyecto.",
    unknownParentTask: "La tarea principal debe ser del mismo proyecto.",
    taskCycle:
      "Una tarea no puede depender de sí misma ni de una de sus subtareas.",
    duplicateCode: "El código {{code}} ya lo usa {{name}}.",
    hoursToInvoice:
      "Quedan {{hours}} horas por facturar. Factúralas o márcalas como no facturables antes de continuar.",
    noLinkedEmployee:
      "Tu cuenta no está vinculada a ningún empleado. Pide a un administrador que la vincule en Empleados o elige al empleado.",
    employeeInactive: "{{name}} está archivado.",
    rateManagersOnly:
      "Solo los propietarios, los administradores y el responsable del proyecto pueden fijar una tarifa por hora en las horas. Déjalo vacío para usar la tarifa del proyecto.",
    projectClosed:
      "{{name}} está cerrado. Vuelve a abrirlo para registrar horas.",
    dayFull:
      "El {{date}} ya tiene {{logged}} horas. Caben como máximo {{left}} más en el día.",
    entryInvoiced:
      "Estas horas están en la factura {{invoice}}. Anula la factura para poder cambiarlas.",
    noPartner: "Asigne primero un cliente al proyecto.",
    notBillable: "Este proyecto no se factura.",
    fixedPriceUseMilestone:
      "Este proyecto tiene un precio cerrado. Factura un hito en lugar de las horas.",
    milestoneNeedsFixedPrice:
      "Los hitos son para proyectos de precio cerrado. Factura las horas registradas.",
    milestoneRequired: "Indica el hito y su importe.",
    nothingToInvoice: "No quedan horas facturables por facturar.",
    selectionNotBillable:
      "Algunas horas seleccionadas ya están facturadas, no son facturables o son de otro proyecto.",
    noRate:
      "Fija primero una tarifa por hora en el proyecto o en el registro de horas.",
    alreadyInvoiced:
      "Otra persona ha facturado parte de estas horas al mismo tiempo. Tu borrador se ha anulado. Recarga la página e inténtalo de nuevo.",
  },
  projectCreate: {
    title: "Nuevo proyecto",
    titleShort: "Nuevo proyecto",
    description:
      "Ponle un nombre al proyecto y añade una fecha de fin si ya la sabes.",
    success: {
      title: "Proyecto creado",
      description: "Ya puedes añadir tareas a este proyecto.",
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
      "Cambia el cliente, el responsable, la facturación, el presupuesto o las fechas.",
    success: {
      title: "Proyecto guardado",
      description: "Los cambios se han guardado.",
    },
  },
  projectArchive: {
    title: "Cerrar proyecto",
    titleShort: "Cerrar proyecto",
    description:
      "Marca el proyecto como terminado o cancelado. Factura primero las horas pendientes.",
    success: {
      title: "Proyecto cerrado",
      description: "Ya no se pueden registrar horas en él.",
    },
    widget: {
      consequence:
        "Mientras el proyecto esté cerrado, nadie puede registrar horas. Para reabrirlo, cambia su estado.",
    },
  },
  projectInvoice: {
    title: "Crear borrador de factura",
    titleShort: "Borrador de factura",
    description:
      "Prepara un borrador para el cliente con las horas del proyecto o un hito de precio cerrado.",
    success: {
      title: "Borrador de factura creado",
      description:
        "El borrador está guardado. Ábrelo para revisar los importes y las líneas. Las horas quedan reservadas hasta que emitas o anules la factura.",
    },
    widget: {
      openDraft: "Abrir borrador",
      eligibleHours: "Horas facturables para este borrador",
      sample:
        "Se muestran las primeras {{entries}} entradas. El total incluye todas las entradas elegibles.",
      previewError:
        "No se pudieron cargar las horas. Vuelve a abrir el formulario.",
      invalidPeriod:
        "La fecha final debe coincidir con la inicial o ser posterior.",
      hoursHint:
        "El borrador incluye las horas facturables pendientes. Si dejas una fecha en blanco, el periodo queda abierto por ese extremo.",
      milestoneHint:
        "Crea un borrador de factura con una sola línea para el hito. Las horas registradas no cambian.",
    },
  },
  taskComment: {
    title: "Comentar tarea",
    titleShort: "Comentar",
    description:
      "Añade un comentario al historial de la tarea. Si eliges otra etapa, la tarea se mueve en el mismo paso.",
    success: {
      title: "Comentario publicado",
      description: "El comentario está en el historial de la tarea.",
    },
  },
  taskCreate: {
    title: "Nueva tarea",
    titleShort: "Nueva tarea",
    description: "Añade una tarea al proyecto.",
    success: {
      title: "Tarea creada",
      description: "Abre la tarea guardada o añade otra desde la lista.",
    },
  },
  taskList: {
    title: "Tareas",
    titleShort: "Tareas",
    description:
      "Consulta las tareas por etapa en el tablero, por fecha límite en el calendario o filtra solo las tuyas.",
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
      "Cambia el título, la persona asignada, la fecha límite o las horas previstas.",
    success: {
      title: "Tarea guardada",
      description: "Los cambios se han guardado.",
    },
  },
  taskMove: {
    title: "Mover tarea",
    titleShort: "Mover",
    description:
      "Mueve una tarea a otra etapa del tablero. Al marcarla como hecha, se guarda cuándo terminó.",
    success: {
      title: "Tarea movida",
      description: "El tablero está al día.",
    },
  },
  timesheetCreate: {
    title: "Registrar horas",
    titleShort: "Registrar horas",
    description: "Apunta las horas que se han trabajado en un proyecto.",
    success: {
      title: "Horas registradas",
      description: "Cuentan para el presupuesto y la facturación del proyecto.",
    },
  },
  timesheetList: {
    title: "Partes de horas",
    titleShort: "Partes de horas",
    description:
      "Consulta las horas por proyecto y empleado. Filtra por las de esta semana, las tuyas o las que quedan por facturar.",
    success: {
      title: "Horas cargadas",
      description: "El parte de horas está al día.",
    },
  },
  timesheetUpdate: {
    title: "Corregir horas",
    titleShort: "Corregir horas",
    description:
      "Corrige la fecha, las horas o la descripción. Las horas facturadas están bloqueadas.",
    success: {
      title: "Horas corregidas",
      description: "El cambio se ha guardado.",
    },
  },
  timesheetDelete: {
    title: "Eliminar horas",
    titleShort: "Eliminar horas",
    description:
      "Borra las horas registradas por error. Las horas facturadas están bloqueadas.",
    success: {
      title: "Horas eliminadas",
      description: "Ya no cuentan para el proyecto.",
    },
    widget: {
      consequence: "Las horas se eliminan definitivamente.",
    },
  },
  workingTime: {
    breakShort:
      "{{taken}} min de pausa. Con más de {{over}} h de trabajo corresponden {{required}} min.",
    dayLong: "{{worked}} h de trabajo, más de {{max}} h en un día.",
    restShort:
      "{{rested}} h de descanso desde el día anterior, menos de {{required}} h.",
  },
  widget: {
    timesColumn: "Horario",
    times: "{{start}}–{{end}}, {{minutes}} min de pausa",
    overdueProjects: "Proyectos vencidos",
    projectDeadline: "Fecha del proyecto",
    overdueWork: "Tareas vencidas",
    minutesLabel: "Minutos",
    minutesHelp: "Escribe cuántos minutos trabajaste, por ejemplo, 45.",
    minutes: "{{minutes}} min",
    useHours: "Introducir en horas",
    useMinutes: "Introducir en minutos",
    finishTask: "Marcar como hecha",
    taskFinished: "Has terminado «{{title}}».",
    taskAdded: "Se añadió «{{title}}». Ya puedes escribir la siguiente tarea.",
    timeSaved:
      "Tu tiempo se guardó. Puedes volver a la tarea o consultar tus horas.",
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
    createInvoice: "Crear borrador de factura",
    preparePeriodDraft: "Borrador para este periodo",
    inInvoiceDraft: "En un borrador de factura",
    includedAmount: "En borradores y facturas",
    includedHours: "Horas en borradores o facturas",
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
    moreTaskActions: "Más acciones",
    sectionMore: "Más datos",
    sectionPlanning: "Planificación",
    sectionInvoices: "Facturas",
    sectionInvoice: "Factura",
    sectionTask: "Tarea",
    sectionTime: "Horas",
    postComment: "Publicar comentario",
    quickAdd: "Añadir tarea",
    quickAddPlaceholder: "Nombre de la tarea",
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
      "Escribe un comentario. Puedes usar Markdown. Pulsa Ctrl+Intro para publicarlo.",
    sectionHistory: "Historial",
    noValue: "Sin definir",
    emptyProjects: "Todavía no hay proyectos",
    emptyProjectsHint:
      "Crea un proyecto para un cliente, planifica las tareas y registra las horas.",
    emptyTasks: "No hay tareas aquí",
    emptyTasksHint:
      "Ponle un nombre a la primera tarea. En los datos adicionales puedes indicar su propio plazo.",
    emptyTimesheets: "No hay horas registradas",
    emptyTimesheetsHint: "Registra horas en un proyecto o cambia el periodo.",
  },
};
