import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    lostCount: "Negocios perdidos",
    wonCount: "Negocios ganados",
  },
  category: "CRM",
  inquiry: {
    home: "Posibles clientes",
    newInquiry: "Registrar consulta",
    saveInquiry: "Guardar consulta",
    inquirySaved: "Consulta guardada",
    inquiryNext: "Abre la consulta para programar una llamada de seguimiento.",
    scheduleCall: "Programar una llamada",
    tomorrow: "Mañana",
    recordCall: "Anotar llamada",
    callNote: "¿De qué hablasteis?",
    callNoteExample: "Por ejemplo: Quiere saber cuánto cuestan 20 sillas.",
    nextCall: "Próxima llamada",
    nextCallHint: "Déjalo en blanco si no hace falta volver a llamar.",
    callSaved: "Llamada anotada",
    callDate: "Próxima llamada el {{date}}.",
    noNextCall: "No hay otra llamada prevista.",
    todayCalls: "Llamadas para hoy",
    allInquiries: "Todas las consultas",
    allActivities: "Todas las tareas",
    filters: "Filtrar el informe",
    possibleSalesHint:
      "Suma de los importes estimados de todas las consultas abiertas.",
    likelySalesHint:
      "Cada importe cuenta según la probabilidad de que se acepte.",
    openInquiries: "Consultas abiertas",
  },
  tags: {
    crm: "CRM",
    pipeline: "Embudo",
    opportunity: "Oportunidad",
    activity: "Actividad",
    stage: "Etapa",
    report: "Informe",
  },
  enums: {
    opportunityStatus: {
      open: "Abierta",
      won: "Ganada",
      lost: "Perdida",
    },
    activityKind: {
      call: "Llamada",
      email: "Correo",
      meeting: "Reunión",
      todo: "Tarea",
    },
    activityDue: {
      overdue: "Vencida",
      today: "Vence hoy",
      week: "Vence esta semana",
    },
  },
  stages: {
    new: "Nueva",
    qualified: "Cualificada",
    proposal: "Presupuesto enviado",
    negotiation: "Negociación",
    won: "Ganada",
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Faltan valores o alguno está fuera de rango.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para trabajar con el embudo.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "Su rol en esta empresa no permite esta acción.",
    },
    notFound: {
      title: "Oportunidad no encontrada",
      description: "La oportunidad no existe o pertenece a otra empresa.",
    },
    conflict: {
      title: "Ahora no es posible",
      description:
        "El registro ha cambiado. Vuelve a cargarlo e inténtalo de nuevo.",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudo guardar el cambio. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Algo ha fallado. Inténtalo de nuevo.",
    },
    network: {
      title: "Sin conexión",
      description: "Revisa tu conexión y vuelve a intentarlo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta primero tus cambios.",
    },
    noCompany: "Crea primero una empresa o únete a una.",
    stageNotFound: "La etapa no existe o pertenece a otra empresa.",
    activityNotFound: "La actividad no existe o pertenece a otra empresa.",
    stageInUse:
      "Todavía hay oportunidades abiertas en esta etapa. Primero muévalas a otra.",
    lastStage: "El embudo necesita al menos una etapa activa.",
    reorderMismatch: "Incluya cada etapa activa una sola vez.",
    stageNameRequired: "Ponle un nombre a la etapa.",
    invalidReference:
      "La etapa, el comercial o el contacto no pertenecen a esta empresa.",
    lostReasonRequired: "Indica por qué se perdió la oportunidad.",
    notOpen:
      "Para cambiar de etapa una oportunidad cerrada, vuelve a abrirla primero.",
    alreadyOpen: "La oportunidad ya está abierta.",
    alreadyWon: "La oportunidad ya está ganada.",
    alreadyLost: "La oportunidad ya está marcada como perdida.",
    quoteExists: "Esta oportunidad ya tiene un presupuesto.",
    quoteNeedsCustomer:
      "Para preparar un presupuesto necesitas un cliente. Añade primero una empresa, una persona de contacto o un correo.",
    alreadyDone: "Esta actividad ya está hecha.",
    invalidPeriod:
      "La fecha de inicio debe ser igual o anterior a la fecha de fin.",
  },
  fields: {
    companyId: {
      label: "Empresa",
      description: "La empresa cuyo embudo gestiona.",
      placeholder: "Elige una empresa",
    },
    search: {
      label: "Buscar",
      description: "Oportunidad, cliente o importe",
      placeholder: "Oportunidad, cliente o importe",
    },
    activitySearch: {
      description: "Busca una actividad por su asunto, oportunidad o nota.",
      placeholder: "Actividad, oportunidad o nota",
    },
    stageId: {
      first: "Primera etapa",
      label: "Etapa",
      description: "Etapa del embudo.",
      placeholder: "Elige una etapa",
    },
    status: {
      label: "Estado",
      description: "Abierta, ganada o perdida.",
      placeholder: "Cualquier estado",
    },
    mine: {
      label: "Solo las mías",
      description: "Solo lo que tiene asignado.",
    },
    ownerUserId: {
      self: "Yo",
      unassigned: "Nadie",
      label: "Comercial",
      description:
        "Responsable de esta oportunidad. Debe ser miembro de la empresa.",
      placeholder: "Elige a un comercial",
    },
    page: {
      label: "Página",
      description: "Número de página.",
    },
    pageSize: {
      label: "Por página",
      description: "Filas por página.",
    },
    opportunityId: {
      label: "Oportunidad",
      description: "La oportunidad en cuestión.",
      placeholder: "Elige una oportunidad",
    },
    title: {
      label: "Oportunidad",
      description: "Lo que quieres vender, p. ej. «20 sillas de oficina».",
      placeholder: "20 sillas de oficina para García S.L.",
    },
    partnerId: {
      label: "Cliente",
      description:
        "Contacto existente. Déjelo vacío para un cliente potencial nuevo.",
      placeholder: "Elige un contacto",
    },
    contactName: {
      label: "Persona de contacto",
      description: "Con quién habla.",
      placeholder: "Lucía Fernández",
    },
    companyName: {
      label: "Empresa cliente",
      description: "Nombre de la empresa del cliente potencial.",
      placeholder: "García S.L.",
    },
    email: {
      label: "Correo",
      description: "Correo del contacto.",
      placeholder: "lucia@example.com",
    },
    phone: {
      label: "Teléfono",
      description: "Teléfono del contacto.",
      placeholder: "+34 912 345 678",
    },
    expectedRevenue: {
      description: "Importe neto que espera facturar.",
      placeholder: "4800",
    },
    currency: {
      label: "Moneda",
      description: "Moneda del ingreso previsto.",
      placeholder: "Moneda de la empresa",
    },
    probability: {
      label: "Probabilidad (%)",
      description:
        "Probabilidad de ganar, de 0 a 100. Si lo deja vacío, se usa la de la etapa.",
      placeholder: "25",
    },
    expectedCloseDate: {
      label: "Cierre previsto",
      description: "Cuándo espera la decisión.",
      placeholder: "Elige una fecha",
    },
    source: {
      label: "Origen",
      description: "De dónde llegó el contacto, p. ej. una feria o la web.",
      placeholder: "Web",
    },
    tags: {
      label: "Etiquetas",
      description: "Etiquetas cortas para ordenar y encontrar oportunidades.",
      placeholder: "Añadir etiqueta",
    },
    description: {
      label: "Notas",
      description: "Notas internas sobre la operación.",
      placeholder: "Necesita la entrega antes de marzo.",
    },
    lostReason: {
      label: "Motivo de pérdida",
      description: "Por qué el cliente dijo que no.",
      placeholder: "Precio demasiado alto",
    },
    name: {
      label: "Nombre de la etapa",
      description: "Aparece como columna en el embudo.",
      placeholder: "Demo agendada",
    },
    stageProbability: {
      label: "Probabilidad (%)",
      description:
        "Probabilidad que se asigna a las oportunidades que entran en esta etapa.",
      placeholder: "40",
    },
    isWonStage: {
      label: "Etapa de ganada",
      description: "Mover aquí una oportunidad la marca como ganada.",
    },
    isFolded: {
      label: "Plegada",
      description: "Mostrar la columna plegada en el kanban.",
    },
    stageIds: {
      label: "Orden de etapas",
      description: "Los ID de todas las etapas activas en el nuevo orden.",
    },
    activityId: {
      label: "Actividad",
      description: "La actividad en cuestión.",
      placeholder: "Elige una actividad",
    },
    kind: {
      label: "Tipo",
      description: "Llamada, correo, reunión o tarea.",
      placeholder: "Elige un tipo",
    },
    summary: {
      label: "Resumen",
      description: "Qué hay que hacer.",
      placeholder: "Llamar por el presupuesto",
    },
    note: {
      label: "Nota",
      description: "Detalles para quien se encargue.",
      placeholder: "Preguntar la fecha de entrega.",
    },
    dueDate: {
      label: "Vencimiento",
      description: "Fecha límite.",
      placeholder: "Elige una fecha",
    },
    assignedUserId: {
      self: "Asignarme la actividad",
      unassigned: "Sin asignar",
      label: "Asignada a",
      description:
        "Quién se encarga de la actividad. Si dejas el campo vacío, te encargas tú.",
      placeholder: "Elige a alguien de la empresa",
    },
    due: {
      label: "Vencimiento",
      description: "Vencidas, que vencen hoy o esta semana.",
      placeholder: "Cualquier fecha",
    },
    includeDone: {
      label: "Incluir hechas",
      description: "Mostrar también las actividades completadas.",
    },
    from: {
      label: "Desde",
      description:
        "Primer día del periodo para operaciones ganadas y perdidas.",
      placeholder: "Elige una fecha",
    },
    to: {
      label: "Hasta",
      description:
        "Último día del periodo para operaciones ganadas y perdidas.",
      placeholder: "Elige una fecha",
    },
  },
  response: {
    platform: "Clientes de la web",
    id: "ID",
    canWrite: "Puedes editar",
    total: "Total",
    title: "Oportunidad",
    customer: "Cliente",
    stageName: "Etapa",
    status: "Estado",
    expectedRevenue: "Importe estimado del pedido",
    weightedRevenue: "Previsión (importe × probabilidad de cierre)",
    currency: "Moneda",
    probability: "Probabilidad (%)",
    expectedCloseDate: "Cierre previsto",
    ownerName: "Comercial",
    nextActivityDate: "Próxima actividad",
    nextActivityOverdue: "Vencida",
    estimateId: "Presupuesto",
    revenueTotals: "Importe estimado de todos los pedidos",
    weightedTotals: "Previsión según la probabilidad de cierre",
    stageCounts: "Oportunidades por etapa",
    stageTotals: "Importes estimados por etapa",
    stages: "Etapas",
    stage: "Etapa",
    name: "Nombre",
    sequence: "Orden",
    isWonStage: "Etapa de ganada",
    isFolded: "Plegada",
    openCount: "Oportunidades abiertas",
    opportunity: "Oportunidad",
    activity: "Actividad",
    activities: "Actividades",
    kind: "Tipo",
    summary: "Resumen",
    note: "Nota",
    dueDate: "Vencimiento",
    assignedName: "Asignada a",
    doneAt: "Hecha el",
    opportunityTitle: "Oportunidad",
    contactName: "Persona de contacto",
    companyName: "Empresa cliente",
    email: "Correo",
    phone: "Teléfono",
    source: "Origen",
    tags: "Etiquetas",
    description: "Notas",
    lostReason: "Motivo de pérdida",
    wonAt: "Ganada el",
    lostAt: "Perdida el",
    createdAt: "Creada",
    estimateNumber: "N.º de presupuesto",
    estimateStatus: "Estado del presupuesto",
    estimateTotal: "Total del presupuesto",
    partnerCreated: "Contacto creado",
    count: "Cantidad",
    wonCount: "Ganadas",
    lostCount: "Perdidas",
    winRate: "Tasa de cierre (%)",
    avgDaysToWin: "Días medios hasta ganar",
    wonRevenue: "Ingreso ganado",
    byStage: "Embudo abierto por etapa",
    byOwner: "Negocios por vendedor",
    periodFrom: "Desde",
    periodTo: "Hasta",
  },
  stageList: {
    title: "Etapas del embudo",
    titleShort: "Etapas",
    description:
      "Las columnas de tu embudo, con su orden y su probabilidad de cierre.",
    success: {
      title: "Etapas cargadas",
      description: "Las etapas de tu embudo están al día.",
    },
    widget: {
      empty: "Todavía no hay etapas.",
      add: "Añadir etapa",
      reorder: "Cambiar orden",
      edit: "Editar",
      archive: "Archivar",
      wonBadge: "Etapa de ganada",
      foldedBadge: "Plegada",
      openCount: "{{count}} abiertas",
      moveUp: "Subir",
      moveDown: "Bajar",
    },
  },
  stageCreate: {
    title: "Añadir etapa",
    titleShort: "Añadir etapa",
    description: "Añade una columna a tu embudo.",
    success: {
      title: "Etapa añadida",
      description: "La etapa ya aparece en tu embudo.",
    },
  },
  stageUpdate: {
    title: "Editar etapa",
    titleShort: "Editar etapa",
    description: "Cambia el nombre o la probabilidad de cierre de una etapa.",
    success: {
      title: "Etapa guardada",
      description: "Se han guardado tus cambios.",
    },
  },
  stageReorder: {
    title: "Reordenar etapas",
    titleShort: "Reordenar",
    description: "Defina el orden de las columnas del embudo.",
    success: {
      title: "Orden guardado",
      description: "El embudo muestra las etapas en el nuevo orden.",
    },
  },
  stageArchive: {
    title: "Archivar etapa",
    titleShort: "Archivar",
    description:
      "Quite una etapa del embudo. Solo es posible si no contiene oportunidades abiertas.",
    success: {
      title: "Etapa archivada",
      description: "La etapa ya no aparece en el embudo.",
    },
    widget: {
      consequence:
        "La columna desaparece del embudo. Las oportunidades ganadas y perdidas conservan su historial.",
    },
  },
  opportunityCreate: {
    title: "Nueva oportunidad",
    titleShort: "Nueva",
    description: "Añade una oportunidad a tu embudo.",
    success: {
      title: "Oportunidad creada",
      description: "Ya aparece en tu embudo.",
    },
  },
  opportunityList: {
    title: "Embudo de ventas",
    titleShort: "Embudo",
    description:
      "Tus oportunidades abiertas por etapa, con los ingresos previstos, los ingresos ponderados y la próxima actividad.",
    success: {
      title: "Embudo cargado",
      description: "Su embudo está al día.",
    },
    widget: {
      presetMine: "Mi embudo",
      presetWon: "Ganadas",
      presetLost: "Perdidas",
      empty: "Todavía no hay oportunidades.",
      emptyHint: "Añade tu primera oportunidad al embudo.",
      noCompany: "Crea una empresa o únete a una para usar el CRM.",
      noActivity: "Sin actividad planificada",
      kanban: "Kanban",
      list: "Lista",
    },
  },
  opportunityGet: {
    title: "Oportunidad",
    titleShort: "Oportunidad",
    description:
      "Una operación con su etapa, cliente, ingreso, actividades y presupuesto.",
    success: {
      title: "Oportunidad cargada",
      description: "La oportunidad está al día.",
    },
    widget: {
      nextQuote:
        "Envía un presupuesto al cliente. El contacto y el título ya están puestos.",
      nextSend: "El cliente todavía no tiene el presupuesto.",
      nextAnswer: "El cliente tiene el presupuesto. ¿Ha aceptado?",
      select: "Abrir",
      edit: "Editar",
      markWon: "Marcar como ganada",
      markLost: "Marcar como perdida",
      reopen: "Reabrir",
      createQuote: "Nuevo presupuesto",
      openQuote: "Abrir presupuesto",
      scheduleActivity: "Planificar actividad",
      markDone: "Hecha",
      deal: "Operación",
      customer: "Cliente",
      quote: "Presupuesto",
      activities: "Actividades",
      noActivities: "Aún no hay nada previsto. Programa el siguiente paso.",
      noValue: "Sin indicar",
      overdue: "Vencida",
      moveFailed: "No se pudo cambiar la etapa.",
    },
  },
  opportunityUpdate: {
    title: "Editar oportunidad",
    titleShort: "Editar",
    description: "Cambia la oportunidad, el cliente o los ingresos previstos.",
    success: {
      title: "Oportunidad guardada",
      description: "Se han guardado tus cambios.",
    },
  },
  opportunityMove: {
    title: "Mover a otra etapa",
    titleShort: "Mover",
    description:
      "Mueve una oportunidad a otra etapa. Se aplica la probabilidad de esa etapa, salvo que indiques otra.",
    success: {
      title: "Etapa cambiada",
      description: "La oportunidad ha pasado a la nueva etapa.",
    },
  },
  opportunityWon: {
    title: "Marcar como ganada",
    titleShort: "Ganada",
    description: "Cierra la oportunidad como ganada.",
    success: {
      title: "Operación ganada",
      description: "La oportunidad está marcada como ganada.",
    },
    widget: {
      consequence:
        "La oportunidad pasa a la etapa de ganada con un 100 % de probabilidad.",
    },
  },
  opportunityLost: {
    title: "Marcar como perdida",
    titleShort: "Perdida",
    description: "Cierra la oportunidad como perdida e indica el motivo.",
    success: {
      title: "Marcada como perdida",
      description: "La oportunidad está cerrada como perdida.",
    },
    widget: {
      consequence:
        "La oportunidad sale del embudo de oportunidades abiertas. Puedes volver a abrirla más adelante.",
    },
  },
  opportunityReopen: {
    title: "Reabrir",
    titleShort: "Reabrir",
    description: "Devuelva una oportunidad ganada o perdida al embudo abierto.",
    success: {
      title: "Reabierta",
      description: "La oportunidad vuelve a estar abierta.",
    },
    widget: {
      consequence:
        "La oportunidad vuelve a estar abierta en su etapa. Si estaba ganada, regresa a la última etapa anterior a ganada.",
    },
  },
  opportunityQuote: {
    title: "Nuevo presupuesto",
    titleShort: "Presupuesto",
    description:
      "Cree un borrador de presupuesto para esta oportunidad. Si no hay un contacto vinculado, se crea uno con los datos del cliente.",
    success: {
      title: "Presupuesto creado",
      description: "Hay un borrador de presupuesto vinculado a la oportunidad.",
    },
    widget: {
      consequence:
        "Crea un borrador de presupuesto para el cliente. Abre el presupuesto para añadir líneas y enviarlo.",
    },
  },
  activityCreate: {
    title: "Planificar actividad",
    titleShort: "Planificar",
    description: "Programa el siguiente paso de una oportunidad.",
    success: {
      title: "Actividad planificada",
      description: "Aparece en la oportunidad y en tus actividades.",
    },
  },
  activityList: {
    title: "Actividades",
    titleShort: "Actividades",
    description: "Llamadas, correos, reuniones y tareas de todo tu embudo.",
    success: {
      title: "Actividades cargadas",
      description: "Tus actividades están al día.",
    },
    widget: {
      presetOverdue: "Mis vencidas",
      presetToday: "Hoy",
      presetWeek: "Esta semana",
      empty: "Ninguna actividad coincide.",
      markDone: "Hecha",
    },
  },
  activityDone: {
    title: "Marcar actividad como hecha",
    titleShort: "Hecha",
    description: "Deje constancia de que la actividad se ha realizado.",
    success: {
      title: "Actividad hecha",
      description: "Pasa al historial de la oportunidad.",
    },
  },
  activityUpdate: {
    title: "Editar actividad",
    titleShort: "Editar",
    description:
      "Cambia el tipo, el resumen, el vencimiento o la persona responsable.",
    success: {
      title: "Actividad guardada",
      description: "Se han guardado tus cambios.",
    },
  },
  pipelineReport: {
    figures: "Indicadores del embudo de ventas",
    period: "Período del informe",
    allSalespeople: "Todo el equipo comercial",
    title: "Análisis del embudo",
    titleShort: "Análisis",
    description:
      "Embudo abierto por etapa, operaciones ganadas y perdidas en un periodo, tasa de cierre y días hasta ganar, por comercial.",
    success: {
      title: "Análisis cargado",
      description: "Las cifras se calculan a partir de tus oportunidades.",
    },
    widget: {
      platformTitle: "Clientes de la web",
      platformHint:
        "Contado a partir de pagos reales: cada cuenta que en el periodo inició un pago, pagó por primera vez o lo abandonó.",
      platformStarted: "Pagos iniciados",
      platformNewCustomers: "Nuevos clientes de pago",
      platformOpen: "Pago pendiente",
      platformAbandoned: "Pagos abandonados",
      platformRevenue: "Ventas de la web",
      openPipeline: "Embudo abierto",
      closed: "Cerradas en el periodo",
      noOwner: "Sin asignar",
      empty: "Todavía no hay oportunidades.",
      days: "{{days}} días",
    },
  },
  widget: {
    sectionMore: "Más datos",
    back: "Volver",
    cancel: "Cancelar",
    save: "Guardar",
    create: "Crear",
    confirm: "Confirmar",
    openOpportunity: "Abrir oportunidad",
    openPipeline: "Abrir embudo",
    noValue: "Sin indicar",
  },
};
