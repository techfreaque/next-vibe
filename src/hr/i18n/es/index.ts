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
      partTime: "Jornada parcial",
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
    teamDay: {
      there: "Está",
      away: "Ausente",
      trip: "De viaje de trabajo",
      requested: "Ausencia solicitada",
      holiday: "Festivo",
      free: "Libre",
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
        "Selecciona sus días habituales de trabajo. Si no marcas ninguno, solo contarán los turnos que añadas para fechas concretas.",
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
    page: {
      label: "Página",
      description: "Número de página, desde 1.",
    },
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
      description: "Número interno de empleado. Debe ser único en tu empresa.",
      placeholder: "E-0001",
    },
    jobTitle: {
      label: "Puesto",
      description: "A qué se dedica la persona, por ejemplo jefe de almacén.",
      placeholder: "Jefe de almacén",
    },
    workEmail: {
      label: "Correo de trabajo",
      description:
        "Dirección de correo en la que el equipo puede contactar con esta persona.",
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
        "Su responsable directo. Se encarga de aprobar sus solicitudes de ausencia.",
    },
    employmentType: {
      label: "Tipo de relación laboral",
      description: "Jornada completa o parcial, trabajo autónomo o prácticas.",
    },
    employmentTypeFilter: {
      description: "Muestra solo el tipo de relación seleccionado.",
    },
    weeklyHours: {
      label: "Horas semanales",
      description: "Jornada semanal pactada en el contrato.",
      placeholder: "40",
    },
    startDate: {
      label: "Fecha de inicio",
    },
    endDate: {
      label: "Fecha de fin",
    },
    employeeStartDate: {
      description: "Primer día de trabajo.",
    },
    employeeEndDate: {
      description: "Último día de trabajo, si se conoce.",
    },
    archiveEndDate: {
      description:
        "Último día de trabajo. Si lo dejas en blanco, se usará la fecha de hoy.",
    },
    country: {
      label: "País de trabajo",
      description: "Elige el país donde trabaja la persona.",
      placeholder: "Elegir un país",
    },
    loginEmail: {
      label: "Acceso",
      description:
        "Selecciona el correo de un miembro de tu empresa para que pueda solicitar sus propias ausencias.",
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
        "Coste de una hora de trabajo, en la moneda de tu empresa. Se usa para calcular el coste de las horas registradas.",
      placeholder: "32.50",
    },
    notes: {
      label: "Notas privadas",
      description: "Solo las ven propietarios, administradores y contables.",
      placeholder: "Detalles del contrato, acuerdos",
    },
    isActive: {
      label: "Activo",
    },
    code: {
      label: "Código",
    },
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
      label: "Imputar costes por departamento",
      description:
        "Crea un centro de coste en Contabilidad para imputar a este departamento sus costes y gastos.",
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
      description:
        "Si archivas este tipo de ausencia, el personal ya no podrá solicitarlo.",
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
        "El responsable aprueba cada solicitud. Si desactivas esta opción, se aprueban al enviarlas.",
    },
    requiresAllocation: {
      label: "Limitar a los días asignados",
      description:
        "Cada persona solo puede usar los días asignados para el año. Desactivado: sin límite, por ejemplo en una baja por enfermedad.",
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
      description: "El año natural al que corresponden los días.",
    },
    yearFilter: {
      description: "Solo este año natural.",
    },
    balanceYear: {
      description: "Año natural. Vacío: el año en curso.",
    },
    amount: {
      label: "Cantidad",
    },
    allocationAmount: {
      description:
        "Número de días u horas. Un valor negativo corrige un registro anterior.",
    },
    note: {
      label: "Nota",
      description: "El motivo, por ejemplo días pendientes del año anterior.",
      placeholder: "Pendientes del año anterior",
    },
    requestEmployee: {
      description:
        "Quién se ausenta. Si no tienes permisos de administración, solo puedes elegirte a ti.",
    },
    requestStart: {
      description: "Primer día de ausencia.",
    },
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
        "Todas las solicitudes, las tuyas o las que esperan tu decisión.",
    },
    decisionNote: {
      label: "Nota para el empleado",
      description: "El empleado la ve junto con la decisión.",
      placeholder: "Que disfrutes del descanso",
    },
  },
  figures: {
    title: "Cifras de personal",
    description:
      "Personas por departamento y tipo, quién falta hoy y qué solicitudes esperan una decisión.",
    range: "Periodo",
    peopleByDepartment: "Personas por departamento",
    peopleByType: "Personas por tipo de contrato",
    absentToday: "Ausentes hoy",
    absentTodayHint: "Personas con una ausencia aprobada para hoy.",
    absentTodayList: "Quién falta hoy",
    requestsToApprove: "Ausencias por aprobar",
    noDepartment: "Sin departamento",
    ownTeamOnly: "Solo tú y las personas a tu cargo.",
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
    allocation: "Días asignados",
    request: "Solicitud de ausencia",
    path: "Departamento",
    depth: "Nivel",
    employeeCount: "Plantilla",
    dimensionId: "Centro de coste",
    directReports: "Colaboradores directos",
    daysTakenThisYear: "Días aprobados este año",
    allocated: "Asignados",
    taken: "Aprobados",
    pending: "Pendientes",
    remaining: "Quedan",
    carriedIn: "Traspasado del año anterior",
    carriedOut: "Traspasado al año siguiente",
    lastYearLeft: "Quedan del año anterior",
    canSubmit: "Puede enviar",
    canDecide: "Puede decidir",
    canCancel: "Puede cancelar",
    why: "De dónde sale",
    left: "Lo que queda",
    allowanceEntered: "Días asignados registrados",
  },
  errors: {
    workCalendarOverlap:
      "Una fecha no puede ser a la vez un turno y un día libre. Elimínala de una de las listas.",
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
      description: "Inicia sesión para gestionar el personal.",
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
      description: "El registro ha cambiado o choca con otro.",
    },
    nameRequired: "Pon un nombre.",
    invalidIban: "{{value}} no es un IBAN válido.",
    invalidDates: "La fecha de fin es anterior a la de inicio.",
    unknownDepartment: "Elige un departamento de esta empresa.",
    unknownManager: "Elige a una persona de esta empresa.",
    unknownType: "Elige un tipo de ausencia de esta empresa.",
    managerCycle:
      "No puedes asignar a alguien como responsable de sí mismo ni de su propio responsable.",
    departmentCycle:
      "Un departamento no puede estar dentro de sí mismo ni de uno de sus subdepartamentos.",
    duplicateNumber: "El número de empleado {{number}} ya es de {{name}}.",
    duplicateCode: "El código {{code}} ya está en uso.",
    notAMember:
      "{{email}} no pertenece a esta empresa. Invita primero a esa persona y luego vincula su acceso.",
    loginLinked: "Este acceso ya pertenece a {{name}}.",
    managesOthers:
      "{{name}} sigue siendo responsable de {{names}}. Asígnales primero otra persona responsable.",
    departmentInUse:
      "{{name}} aún tiene {{employees}} empleados activos y {{children}} subdepartamentos activos. Trasládalos antes de continuar.",
    employeeInactive: "Este empleado está archivado.",
    hoursExceedSpan:
      "Para {{days}} días has indicado {{hours}} horas. El máximo es de 24 horas por día.",
    crossYear:
      "Divide el permiso en dos solicitudes: una hasta el 31 de diciembre de {{year}} y otra a partir del 1 de enero. Cada día se descuenta del saldo del año al que corresponde.",
    unitInUse:
      "Este tipo ya tiene días asignados o solicitudes, así que su unidad no puede cambiar. Crea un tipo nuevo.",
    typeInactive: "Este tipo de ausencia está archivado.",
    hoursRequired: "Indica las horas. Este tipo de ausencia se mide en horas.",
    noWorkingDays:
      "La persona no tiene días de trabajo programados en este periodo.",
    zeroAmount: "Introduce una cantidad distinta de 0.",
    overlap: "{{name}} ya tiene una ausencia del {{start}} al {{end}}.",
    overBalance:
      "La solicitud es de {{amount}}. El saldo disponible de {{type}} para {{year}} es de {{remaining}}.",
    notSelfService:
      "Solo puedes solicitar y modificar tus propias ausencias. Los administradores gestionan las de todo el personal.",
    selfApproval: "No puedes aprobar ni rechazar tus propias ausencias.",
    notApprover:
      "Solo el responsable directo o un administrador de la empresa puede aprobar o rechazar esta solicitud.",
    wrongStatus:
      "Esta solicitud está {{status}}. Ese paso no es posible ahora.",
  },
  employeeCreate: {
    title: "Nuevo empleado",
    titleShort: "Nuevo empleado",
    description:
      "Añade a alguien que trabaja para la empresa. Tú decides si le das acceso.",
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
      "Cambia el puesto, el departamento, el responsable, el acceso o los datos privados.",
    success: {
      title: "Empleado guardado",
      description: "Los cambios se han guardado.",
    },
  },
  employeeArchive: {
    title: "Archivar empleado",
    titleShort: "Archivar",
    description:
      "Archiva la ficha de quien ya no trabaja en la empresa. Podrás seguir consultando su historial.",
    success: {
      title: "Empleado archivado",
      description: "Ya no aparece en el directorio activo.",
    },
    widget: {
      consequence:
        "La persona sale de la lista de empleados y ya no puede pedir ausencias. Las solicitudes y los días anteriores se conservan.",
    },
  },
  departmentCreate: {
    title: "Nuevo departamento",
    titleShort: "Nuevo departamento",
    description:
      "Añade un departamento. Si quieres, puedes crearlo dentro de otro.",
    success: {
      title: "Departamento añadido",
      description: "Ya puedes asignarle personal.",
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
    description:
      "Cambia el nombre, la ubicación o el responsable de un departamento.",
    success: {
      title: "Departamento guardado",
      description: "Los cambios se han guardado.",
    },
  },
  departmentArchive: {
    title: "Archivar departamento",
    titleShort: "Archivar",
    description: "Archiva un departamento en el que ya no trabaja nadie.",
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
      "Añade un tipo de ausencia, por ejemplo días de formación o permiso parental.",
    success: {
      title: "Tipo de ausencia añadido",
      description: "Los empleados ya pueden solicitarlo.",
    },
  },
  typeList: {
    title: "Tipos de ausencia",
    titleShort: "Tipos de ausencia",
    description: "Los tipos de ausencia de tu empresa y sus reglas.",
    success: {
      title: "Tipos de ausencia cargados",
      description: "La lista está al día.",
    },
  },
  typeUpdate: {
    title: "Editar tipo de ausencia",
    titleShort: "Editar",
    description:
      "Cambia el nombre o las reglas de un tipo de ausencia, o archívalo.",
    success: {
      title: "Tipo de ausencia guardado",
      description: "Los cambios se aplican a las nuevas solicitudes.",
    },
  },
  allocationCreate: {
    title: "Asignar días",
    titleShort: "Asignar días",
    description: "Cuántos días u horas puede usar la persona en un año.",
    carry: {
      done: "Traspasado de {{year}} a {{next}}: {{amount}}",
      from: "Año del que vienen los días",
      title: "Traspasar los días de {{year}}",
      help: "Los días salen de {{year}} y cuentan en {{next}}. Nada cuenta dos veces.",
      note: "Traspaso de {{year}} a {{next}}",
    },
    success: {
      title: "Días asignados",
      description: "Los días ya se pueden usar.",
    },
  },
  allocationList: {
    title: "Días asignados por año",
    titleShort: "Días asignados",
    description:
      "Los días u horas que recibe cada persona al año. Lo que le queda está en Días que quedan.",
    success: {
      title: "Días cargados",
      description: "La lista está al día.",
    },
  },
  requestCreate: {
    title: "Solicitar ausencia",
    titleShort: "Solicitar ausencia",
    description:
      "Elige el tipo y las fechas. En el siguiente paso podrás enviar la solicitud.",
    success: {
      title: "Borrador guardado",
      description: "Envía la solicitud a la persona responsable.",
    },
  },
  requestList: {
    title: "Ausencias",
    titleShort: "Ausencias",
    description:
      "Filtra las solicitudes por estado o consúltalas en el calendario.",
    success: {
      title: "Ausencias cargadas",
      description: "La lista está al día.",
    },
  },
  requestSubmit: {
    title: "Enviar solicitud",
    titleShort: "Enviar",
    description: "Envía el borrador a la persona responsable.",
    success: {
      title: "Solicitud enviada",
      description:
        "La solicitud pasa al responsable. Si no necesita su aprobación, se aprueba al momento.",
    },
    widget: {
      consequence:
        "Los días u horas solicitados se reservan del saldo hasta que el responsable decida.",
    },
  },
  requestApprove: {
    title: "Aprobar solicitud",
    titleShort: "Aprobar",
    description: "Aprueba la ausencia.",
    success: {
      title: "Solicitud aprobada",
      description: "Los días se descuentan de los asignados.",
    },
    widget: {
      approvedFor: "Solicitud de {{name}} aprobada.",
      leftAfter: "Quedan después",
      alsoAway: "También faltan esos días",
      nobodyAway: "Nadie",
      consequence:
        "La ausencia queda confirmada y los días se descuentan de los asignados.",
    },
  },
  requestRefuse: {
    title: "Rechazar solicitud",
    titleShort: "Rechazar",
    description: "Rechaza la solicitud e indica brevemente el motivo.",
    success: {
      title: "Solicitud rechazada",
      description: "Los días u horas vuelven a estar disponibles.",
    },
    widget: {
      consequence:
        "El empleado verá tu nota. Los días u horas vuelven a estar disponibles.",
    },
  },
  requestCancel: {
    title: "Cancelar solicitud",
    titleShort: "Cancelar",
    description: "Retira una solicitud, aunque ya esté aprobada.",
    success: {
      title: "Solicitud cancelada",
      description: "Los días u horas vuelven a estar disponibles.",
    },
    widget: {
      consequence:
        "Los días u horas pendientes o aprobados vuelven a estar disponibles.",
    },
  },
  balance: {
    plusLastYear: "{{left}} + {{amount}} de {{year}}",
    search: "Busca a una persona por su nombre",
    grants: "Ver días asignados",
    title: "Días que quedan",
    titleShort: "Días que quedan",
    description: "Cuántos días le quedan a cada persona y de dónde salen.",
    success: {
      title: "Cargado",
      description: "Los saldos están al día.",
    },
    why: {
      allowance: "{{amount}} asignados",
      carriedIn: "{{amount}} traspasados de {{year}}",
      carriedOut: "{{amount}} traspasados a {{year}}",
      approved: "{{amount}} aprobados ({{dates}})",
      waiting: "{{amount}} pendientes ({{dates}})",
      more: "{{count}} más",
      noAllowance: "Aún no hay días asignados para {{year}}.",
      lastYear: "quedan {{amount}} de {{year}}, sin traspasar",
      nothing: "Nada registrado.",
    },
    takeOver: "Traspasar {{amount}} de {{year}}",
    left: "{{type}} {{year}}: quedan {{remaining}}",
    sentence: "{{type}} {{year}}: ahora quedan {{remaining}} ({{why}}).",
    after: "Después: {{amount}}.",
    requests: "Ver ausencias",
    leftIn: "Quedan en {{year}}",
    approvedIn: "Días aprobados en {{year}}",
    notEntered: "Sin registrar",
  },
  workflow: {
    upcoming: "Próximas ausencias",
    nextWeek: "Próxima semana",
    recordTimeOff: "Registrar días libres",
    recordNow: "Los días se registran o se envían a aprobación si hace falta.",
    recorded: "Días libres registrados",
    recordedMessage:
      "Las fechas están aprobadas. No tienes que hacer nada más.",
    submitted: "Enviado para aprobación",
    submittedMessage:
      "Las fechas se confirmarán cuando se apruebe la solicitud.",
    allowanceAdded: "Se han añadido {{amount}} a los días de {{year}}.",
    grantAndRecord: "Asignar {{amount}} más y registrar la ausencia",
    grantDays: "Asignar días",
    employeeReady:
      "{{name}} ya está en tu lista de personal. Ahora puedes registrar sus días de ausencia.",
    saveEmployee: "Guardar empleado",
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
    newAllocation: "Asignar días",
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
    datedShiftsOnly: "Solo turnos en fechas concretas",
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
      "Solo cuentan los días que la persona trabaja. Los festivos no gastan vacaciones.",
    noCompany: "Todavía no es miembro de ninguna empresa.",
    emptyEmployees: "Aún no hay empleados",
    emptyEmployeesHint:
      "Añade a las personas que trabajan para ti. Tú decides si les das acceso.",
    emptyDepartments: "Aún no hay departamentos",
    emptyDepartmentsHint:
      "Crea departamentos para agrupar al personal y sus costes.",
    emptyTypes: "No hay tipos de ausencia",
    emptyAllocations: "Aún no hay días asignados",
    emptyAllocationsHint:
      "Asigna los días u horas de vacaciones y permisos que puede usar cada persona durante el año.",
    emptyRequests: "No hay solicitudes de ausencia",
    nothingToApprove: "No tienes solicitudes pendientes de aprobar",
    emptyBalances: "Aún no hay empleados",
  },
  holidays: {
    counted: "Se descuentan {{amount}}.",
    free: "{{days}}: festivos, no cuentan.",
    regionUnknown:
      "Los festivos de tu región solo cuentan si aparece en la dirección de la empresa.",
    national:
      "Solo conocemos los festivos nacionales. Añade los autonómicos y locales como días libres en el horario.",
    missing:
      "No hay calendario de festivos para este país. Añádelos como días libres en el horario.",
  },
  team: {
    title: "¿Quién está?",
    description: "Elige un día y mira quién está y quién falta.",
    success: {
      title: "Cargado",
      description: "La semana está al día.",
    },
    summary: "{{day}}: {{parts}}",
    thereOf: "presentes: {{there}} de {{total}}",
    awayCount: "ausentes: {{count}}",
    tripCount: "de viaje de trabajo: {{count}}",
    askedCount: "pedido y sin decidir: {{count}}",
    asked: "Pedido, sin decidir ({{count}})",
    decide: "Decidir las solicitudes",
    holiday: "{{day}} es festivo",
    nobodyWorks: "{{day}}: nadie tiene turno",
    day: {
      label: "Día",
      description: "El día que quieres consultar. Vacío: hoy.",
    },
    week: "Toda la semana",
    previousWeek: "Semana anterior",
    nextWeek: "Semana siguiente",
    today: "Hoy",
    away: "Ausentes ({{count}})",
    there: "Presentes ({{count}})",
    off: "No trabajan ese día ({{count}})",
    trip: "De viaje de trabajo ({{count}})",
    awayUntil: "{{type}} hasta el {{date}}",
    tripUntil: "Viaje de trabajo: {{place}}, hasta el {{date}}",
    askedUntil: "Ha pedido {{type}} hasta el {{date}}",
    allThere: "{{day}}: están todos ({{total}})",
  },
};
