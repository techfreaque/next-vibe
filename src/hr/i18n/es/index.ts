import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Empleados",
  tags: {
    hr: "RR. HH.",
    employee: "Empleados",
    department: "Departamentos",
    timeOff: "Ausencias",
  },
  enums: {
    workWeekday: {
      monday: "Lunes",
      tuesday: "Martes",
      wednesday: "Miércoles",
      thursday: "Jueves",
      friday: "Viernes",
      saturday: "Sábado",
      sunday: "Domingo",
    },
    employmentType: {
      fullTime: "Jornada completa",
      partTime: "Media jornada",
      contractor: "Autónomo",
      intern: "Becario",
    },
    timeOffUnit: {
      days: "Días",
      hours: "Horas",
    },
    timeOffStatus: {
      draft: "Borrador",
      submitted: "Pendiente de aprobación",
      approved: "Aprobada",
      refused: "Rechazada",
      cancelled: "Cancelada",
    },
    statusFilter: {
      active: "Activos",
      archived: "Archivados",
      all: "Todos",
    },
    requestScope: {
      all: "Todas las solicitudes",
      mine: "Mis solicitudes",
      toApprove: "Por aprobar",
    },
  },
  defaultTypes: {
    paidLeave: "Vacaciones",
    sickLeave: "Baja por enfermedad",
    unpaidLeave: "Permiso no retribuido",
  },
  fields: {
    workWeek: {
      label: "Días de trabajo habituales",
      description:
        "Selecciona los días en que suele trabajar. Si no seleccionas ninguno, solo contarán los turnos con fecha.",
    },
    extraWorkDays: {
      label: "Turnos adicionales",
      description:
        "Añade las fechas en que trabaja fuera de su horario semanal.",
    },
    daysOff: {
      label: "Días libres programados",
      description:
        "Añade sus días libres, incluidos los festivos en los que no trabaja.",
    },
    companyId: {
      label: "Empresa",
      description: "La empresa a la que pertenece este registro.",
    },
    search: {
      label: "Buscar",
      description: "Nombre, número de empleado, puesto o correo.",
      placeholder: "Buscar",
    },
    statusFilter: {
      label: "Estado",
      description: "Mostrar registros activos, archivados o todos.",
    },
    page: { label: "Página", description: "Número de página, desde 1." },
    pageSize: {
      label: "Por página",
      description: "Filas por página (máximo 200).",
    },
    name: {
      label: "Nombre",
      description:
        "Nombre completo tal como figura en el contrato y la nómina.",
      placeholder: "Anna Weber",
    },
    employeeNumber: {
      label: "Número de empleado",
      description: "Su número interno de personal. Único dentro de la empresa.",
      placeholder: "E-0001",
    },
    jobTitle: {
      label: "Puesto",
      description: "A qué se dedica la persona, por ejemplo jefe de almacén.",
      placeholder: "Jefe de almacén",
    },
    workEmail: {
      label: "Correo de trabajo",
      description: "Donde los compañeros contactan con esta persona.",
      placeholder: "name@example.com",
    },
    workPhone: {
      label: "Teléfono de trabajo",
      description: "Línea directa o móvil de empresa.",
      placeholder: "+49 30 1234567",
    },
    departmentId: {
      label: "Departamento",
      description: "El departamento en el que trabaja esta persona.",
    },
    departmentFilter: {
      description: "Solo las personas de este departamento.",
    },
    managerId: {
      label: "Responsable",
      description:
        "A quién reporta esta persona. El responsable aprueba sus ausencias.",
    },
    employmentType: {
      label: "Tipo de contrato",
      description: "Jornada completa, media jornada, autónomo o becario.",
    },
    employmentTypeFilter: {
      description: "Solo este tipo de contrato.",
    },
    weeklyHours: {
      label: "Horas semanales",
      description: "Jornada semanal pactada en el contrato.",
      placeholder: "40",
    },
    startDate: { label: "Fecha de inicio" },
    endDate: { label: "Fecha de fin" },
    employeeStartDate: { description: "Primer día de trabajo." },
    employeeEndDate: { description: "Último día de trabajo, si se conoce." },
    archiveEndDate: {
      description: "Último día de trabajo. Vacío: hoy.",
    },
    country: {
      label: "País de trabajo",
      description: "Elige el país donde trabaja la persona.",
      placeholder: "Elegir un país",
    },
    loginEmail: {
      label: "Acceso",
      description:
        "Correo de un miembro de la empresa. Con acceso, la persona puede solicitar sus propias ausencias.",
      placeholder: "name@example.com",
    },
    iban: {
      label: "IBAN",
      description: "Cuenta bancaria para el reembolso de gastos.",
      placeholder: "DE89 3704 0044 0532 0130 00",
    },
    hourlyCost: {
      label: "Coste por hora",
      description:
        "Coste por hora en la moneda de la empresa, para valorar las hojas de horas.",
      placeholder: "32.50",
    },
    notes: {
      label: "Notas privadas",
      description: "Solo las ven propietarios, administradores y contables.",
      placeholder: "Detalles del contrato, acuerdos",
    },
    isActive: { label: "Activo" },
    code: { label: "Código" },
    departmentName: {
      description: "Nombre del departamento, por ejemplo Almacén.",
      placeholder: "Almacén",
    },
    departmentCode: {
      description: "Código corto para informes. Único dentro de la empresa.",
      placeholder: "WH",
    },
    parentId: {
      label: "Departamento superior",
      description: "El departamento del que forma parte este.",
    },
    managerEmployeeId: {
      label: "Jefe de departamento",
      description: "El empleado que dirige este departamento.",
    },
    createDimension: {
      label: "Costes por departamento",
      description:
        "Crea un centro de coste equivalente en contabilidad para imputarle costes y gastos.",
    },
    typeName: {
      description:
        "Nombre que ven los empleados, por ejemplo Días de formación.",
      placeholder: "Días de formación",
    },
    typeCode: {
      description: "Código fijo para exportaciones, por ejemplo TRAINING.",
      placeholder: "TRAINING",
    },
    typeActive: {
      description: "Los tipos archivados ya no se pueden solicitar.",
    },
    unit: {
      label: "Unidad",
      description: "Se cuenta en días o en horas.",
    },
    isPaid: {
      label: "Retribuido",
      description: "El empleado sigue cobrando durante esta ausencia.",
    },
    requiresApproval: {
      label: "Requiere aprobación",
      description:
        "El responsable aprueba cada solicitud. Desactivado: las solicitudes enviadas se aprueban al momento.",
    },
    requiresAllocation: {
      label: "Requiere asignación",
      description:
        "Los empleados solo pueden disfrutar lo asignado para el año. Desactivado: sin límite, por ejemplo la baja por enfermedad.",
    },
    sortOrder: {
      label: "Orden",
      description: "Los números más bajos aparecen primero.",
    },
    employeeId: {
      label: "Empleado",
      description: "El empleado.",
    },
    employeeFilter: {
      description: "Solo este empleado.",
    },
    typeId: {
      label: "Tipo de ausencia",
      description: "Vacaciones, baja por enfermedad u otro tipo.",
    },
    typeFilter: {
      description: "Solo este tipo.",
    },
    year: {
      label: "Año",
      description: "Año natural para el que vale la asignación.",
    },
    yearFilter: {
      description: "Solo este año natural.",
    },
    balanceYear: {
      description: "Año natural. Vacío: el año en curso.",
    },
    amount: { label: "Cantidad" },
    allocationAmount: {
      description:
        "Días u horas, en la unidad del tipo. Una cantidad negativa corrige una asignación anterior.",
    },
    note: {
      label: "Nota",
      description: "El motivo, por ejemplo días pendientes del año anterior.",
      placeholder: "Pendientes del año anterior",
    },
    requestEmployee: {
      description:
        "Quién se ausenta. Sin permisos de administrador: usted mismo.",
    },
    requestStart: { description: "Primer día de ausencia." },
    requestEnd: {
      description: "Último día libre. Déjalo en blanco si solo pides un día.",
    },
    hours: {
      label: "Horas",
      description: "Horas de ausencia, para tipos que se cuentan en horas.",
    },
    reason: {
      label: "Motivo",
      description: "Opcional. Lo ve quien aprueba.",
      placeholder: "Vacaciones de verano",
    },
    requestId: {
      label: "Solicitud de ausencia",
      description: "La solicitud que se va a modificar.",
    },
    requestStatus: {
      label: "Estado",
      description: "Borrador, pendiente, aprobada, rechazada o cancelada.",
    },
    scope: {
      label: "Mostrar",
      description:
        "Todas las solicitudes, las suyas o las que esperan su decisión.",
    },
    decisionNote: {
      label: "Nota para el empleado",
      description: "El empleado la ve junto con la decisión.",
      placeholder: "Que disfrute del descanso",
    },
  },
  response: {
    id: "ID",
    total: "Total",
    currentPage: "Página",
    pageSizeApplied: "Por página",
    pageCount: "Páginas",
    selectedCompanyId: "Empresa",
    canWrite: "Puede editar",
    canSeePrivate: "Ve datos privados",
    hasLogin: "Tiene acceso",
    employee: "Empleado",
    department: "Departamento",
    type: "Tipo de ausencia",
    allocation: "Asignación",
    request: "Solicitud de ausencia",
    path: "Departamento",
    depth: "Nivel",
    employeeCount: "Plantilla",
    dimensionId: "Centro de coste",
    directReports: "Colaboradores directos",
    daysTakenThisYear: "Días de ausencia este año",
    allocated: "Asignados",
    taken: "Disfrutados",
    pending: "Pendientes",
    remaining: "Disponibles",
    canSubmit: "Puede enviar",
    canDecide: "Puede decidir",
    canCancel: "Puede cancelar",
  },
  errors: {
    workCalendarOverlap:
      "Una fecha no puede ser a la vez un turno y un día libre. Elimínala de una de las listas.",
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
      description: "Inicie sesión para gestionar los empleados.",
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
      description: "Algo falló por nuestra parte. Inténtelo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Algo salió mal. Inténtelo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarde o descarte primero sus cambios.",
    },
    conflict: {
      title: "Ahora no es posible",
      description: "El registro ha cambiado o choca con otro.",
    },
    nameRequired: "Introduzca un nombre.",
    invalidIban: "{{value}} no es un IBAN válido.",
    invalidDates: "La fecha de fin es anterior a la de inicio.",
    unknownDepartment: "Elija un departamento de esta empresa.",
    unknownManager: "Elija un empleado de esta empresa.",
    unknownType: "Elija un tipo de ausencia de esta empresa.",
    managerCycle:
      "Nadie puede reportarse a sí mismo ni a alguien que le reporta.",
    departmentCycle:
      "Un departamento no puede estar dentro de sí mismo ni de uno de sus subdepartamentos.",
    duplicateNumber: "El número de empleado {{number}} ya es de {{name}}.",
    duplicateCode: "El código {{code}} ya está en uso.",
    notAMember:
      "{{email}} no es miembro de esta empresa. Invítelo primero y luego vincule el acceso.",
    loginLinked: "Este acceso ya pertenece a {{name}}.",
    managesOthers:
      "{{name}} sigue siendo responsable de {{names}}. Asígneles primero otro responsable.",
    departmentInUse:
      "{{name}} todavía tiene {{employees}} empleados activos y {{children}} subdepartamentos activos. Muévalos primero.",
    employeeInactive: "Este empleado está archivado.",
    hoursExceedSpan:
      "{{hours}} horas no caben en {{days}} días. Indica como máximo 24 horas por día.",
    crossYear:
      "Divida este permiso al final del año: una solicitud hasta el 31 de diciembre de {{year}} y otra desde el 1 de enero. Cada año descuenta sus propios días.",
    unitInUse:
      "Este tipo ya tiene asignaciones o solicitudes. Su unidad no puede cambiar: cree un tipo nuevo.",
    typeInactive: "Este tipo de ausencia está archivado.",
    hoursRequired: "Introduzca las horas: este tipo se cuenta en horas.",
    noWorkingDays:
      "La persona no tiene días de trabajo programados en este periodo.",
    zeroAmount: "Introduzca una cantidad distinta de 0.",
    overlap: "{{name}} ya tiene una ausencia del {{start}} al {{end}}.",
    overBalance:
      "De {{type}} {{year}} solo quedan {{remaining}}. Esta solicitud necesita {{amount}}.",
    notSelfService:
      "Solo puede solicitar y modificar sus propias ausencias. Los administradores gestionan las de todos.",
    selfApproval: "No puede aprobar ni rechazar sus propias ausencias.",
    notApprover:
      "Solo el responsable del empleado o un administrador de la empresa puede decidir esta solicitud.",
    wrongStatus:
      "Esta solicitud está {{status}}. Ese paso no es posible ahora.",
  },
  employeeCreate: {
    title: "Nuevo empleado",
    titleShort: "Nuevo empleado",
    description:
      "Añada a una persona que trabaja para la empresa. El acceso es opcional.",
    success: {
      title: "Empleado añadido",
      description: "El empleado ya figura en el directorio.",
    },
  },
  employeeList: {
    title: "Empleados",
    titleShort: "Empleados",
    description:
      "Todas las personas que trabajan para la empresa, por departamento.",
    success: {
      title: "Empleados cargados",
      description: "El directorio de empleados está al día.",
    },
  },
  employeeGet: {
    title: "Empleado",
    titleShort: "Empleado",
    description:
      "Un empleado con su departamento, responsable, colaboradores directos y saldo de vacaciones del año.",
    success: {
      title: "Empleado cargado",
      description: "La ficha del empleado está al día.",
    },
  },
  employeeUpdate: {
    title: "Editar empleado",
    titleShort: "Editar",
    description:
      "Cambie el puesto, departamento, responsable, acceso o datos privados.",
    success: {
      title: "Empleado guardado",
      description: "Los cambios se han guardado.",
    },
  },
  employeeArchive: {
    title: "Archivar empleado",
    titleShort: "Archivar",
    description:
      "Marque a quien ya no está en la empresa. Su historial se conserva.",
    success: {
      title: "Empleado archivado",
      description: "Ya no aparece en el directorio activo.",
    },
    widget: {
      consequence:
        "El empleado sale del directorio activo y no puede solicitar ausencias. Las solicitudes y asignaciones anteriores se conservan.",
    },
  },
  departmentCreate: {
    title: "Nuevo departamento",
    titleShort: "Nuevo departamento",
    description: "Añada un departamento, si quiere dentro de otro.",
    success: {
      title: "Departamento añadido",
      description: "Ya puede asignarle empleados.",
    },
  },
  departmentList: {
    title: "Departamentos",
    titleShort: "Departamentos",
    description: "Cómo se organiza la empresa, con jefes y plantilla.",
    success: {
      title: "Departamentos cargados",
      description: "El organigrama está al día.",
    },
  },
  departmentUpdate: {
    title: "Editar departamento",
    titleShort: "Editar",
    description: "Cambie el nombre, la ubicación o el jefe de un departamento.",
    success: {
      title: "Departamento guardado",
      description: "Los cambios se han guardado.",
    },
  },
  departmentArchive: {
    title: "Archivar departamento",
    titleShort: "Archivar",
    description: "Cierre un departamento en el que ya no trabaja nadie.",
    success: {
      title: "Departamento archivado",
      description: "Ya no aparece en el organigrama activo.",
    },
    widget: {
      consequence:
        "Solo es posible si no le quedan empleados activos ni subdepartamentos activos.",
    },
  },
  typeCreate: {
    title: "Nuevo tipo de ausencia",
    titleShort: "Nuevo tipo",
    description:
      "Añada un tipo de ausencia, por ejemplo días de formación o permiso parental.",
    success: {
      title: "Tipo de ausencia añadido",
      description: "Los empleados ya pueden solicitarlo.",
    },
  },
  typeList: {
    title: "Tipos de ausencia",
    titleShort: "Tipos de ausencia",
    description: "Las ausencias que ofrece su empresa y sus reglas.",
    success: {
      title: "Tipos de ausencia cargados",
      description: "La lista está al día.",
    },
  },
  typeUpdate: {
    title: "Editar tipo de ausencia",
    titleShort: "Editar",
    description: "Cambie el nombre o las reglas de un tipo, o archívelo.",
    success: {
      title: "Tipo de ausencia guardado",
      description: "Los cambios se aplican a las nuevas solicitudes.",
    },
  },
  allocationCreate: {
    title: "Asignar días",
    titleShort: "Asignar",
    description: "Conceda a un empleado días u horas de un tipo para un año.",
    success: {
      title: "Días asignados",
      description: "El saldo ya los incluye.",
    },
  },
  allocationList: {
    title: "Asignaciones",
    titleShort: "Asignaciones",
    description: "Cuánto tiene asignado cada empleado, por tipo y año.",
    success: {
      title: "Asignaciones cargadas",
      description: "La lista está al día.",
    },
  },
  requestCreate: {
    title: "Solicitar ausencia",
    titleShort: "Solicitar ausencia",
    description: "Elija el tipo y las fechas. La envía en el siguiente paso.",
    success: {
      title: "Borrador guardado",
      description: "Envíelo para que llegue al responsable.",
    },
  },
  requestList: {
    title: "Ausencias",
    titleShort: "Ausencias",
    description: "Solicitudes por estado y en el calendario.",
    success: {
      title: "Ausencias cargadas",
      description: "La lista está al día.",
    },
  },
  requestSubmit: {
    title: "Enviar solicitud",
    titleShort: "Enviar",
    description: "Envíe el borrador al responsable.",
    success: {
      title: "Solicitud enviada",
      description:
        "Ahora decide el responsable. Los tipos sin aprobación se aprueban al momento.",
    },
    widget: {
      consequence:
        "Los días quedan pendientes y se descuentan del saldo hasta que decida el responsable.",
    },
  },
  requestApprove: {
    title: "Aprobar solicitud",
    titleShort: "Aprobar",
    description: "Conceda la ausencia.",
    success: {
      title: "Solicitud aprobada",
      description: "Los días cuentan como disfrutados.",
    },
    widget: {
      consequence: "Los días cuentan como disfrutados y salen del saldo.",
    },
  },
  requestRefuse: {
    title: "Rechazar solicitud",
    titleShort: "Rechazar",
    description: "Deniegue la solicitud con un motivo breve.",
    success: {
      title: "Solicitud rechazada",
      description: "Los días vuelven al saldo.",
    },
    widget: {
      consequence: "El empleado ve su nota. Los días vuelven al saldo.",
    },
  },
  requestCancel: {
    title: "Cancelar solicitud",
    titleShort: "Cancelar",
    description: "Retire una solicitud, aunque ya esté aprobada.",
    success: {
      title: "Solicitud cancelada",
      description: "Los días vuelven al saldo.",
    },
    widget: {
      consequence: "Los días pendientes o aprobados vuelven al saldo.",
    },
  },
  balance: {
    title: "Saldos de vacaciones",
    titleShort: "Saldos",
    description:
      "Por empleado y tipo: asignados, disfrutados, pendientes y disponibles en el año.",
    success: {
      title: "Saldos cargados",
      description: "Los saldos están al día.",
    },
  },
  widget: {
    back: "Volver",
    save: "Guardar",
    saveDraft: "Guardar borrador",
    edit: "Editar",
    archive: "Archivar",
    submit: "Enviar",
    approve: "Aprobar",
    refuse: "Rechazar",
    cancelRequest: "Cancelar solicitud",
    retry: "Reintentar",
    loading: "Cargando",
    yes: "Sí",
    no: "No",
    active: "Activo",
    archived: "Archivado",
    count: "{{shown}} de {{total}}",
    newEmployee: "Nuevo empleado",
    newDepartment: "Nuevo departamento",
    newType: "Nuevo tipo",
    newAllocation: "Asignar",
    newRequest: "Solicitar ausencia",
    openEmployee: "Abrir ficha",
    allDepartments: "Todos los departamentos",
    allTypes: "Todos los tipos",
    allRequests: "Todas las solicitudes",
    requestTimeOff: "Solicitar ausencia",
    sectionIdentity: "Persona",
    sectionWorkCalendar: "Horario de trabajo",
    addCalendarDate: "Añadir fecha a {{label}}",
    removeCalendarDate: "Quitar {{date}}",
    datedShiftsOnly: "Solo turnos con fecha",
    sectionWork: "Trabajo",
    sectionPrivate: "Datos privados",
    sectionMore: "Más datos",
    sectionPay: "Cuenta bancaria, coste y notas (privado)",
    sectionTimeOff: "Ausencias {{year}}",
    noLogin: "Sin acceso",
    remainingOf: "{{remaining}} disponibles de {{allocated}}",
    unlimited: "Sin límite",
    headcount: "{{count}} personas",
    period: "Periodo",
    holidaysHint:
      "Los permisos en días siguen el horario de la persona. Registra sus festivos libres como días libres programados.",
    balanceLeft:
      "{{type}}: {{remaining}} disponibles, {{pending}} pendientes de aprobación.",
    balanceUnlimited: "{{type}}: sin límite.",
    balanceLine:
      "{{remaining}} disponibles · {{taken}} disfrutados · {{pending}} pendientes",
    balanceSubtitle: "Saldos de {{year}}",
    noCompany: "Todavía no es miembro de ninguna empresa.",
    emptyEmployees: "Aún no hay empleados",
    emptyEmployeesHint:
      "Añada a las personas que trabajan para usted, con o sin acceso.",
    emptyDepartments: "Aún no hay departamentos",
    emptyDepartmentsHint: "Cree departamentos para agrupar empleados y costes.",
    emptyTypes: "No hay tipos de ausencia",
    emptyAllocations: "Aún no hay asignaciones",
    emptyAllocationsHint:
      "Define cuánto tiempo libre puede tomar una persona durante el año.",
    emptyRequests: "No hay solicitudes de ausencia",
    nothingToApprove: "Nada pendiente de su aprobación",
    emptyBalances: "No hay saldos que mostrar",
  },
};
