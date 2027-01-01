import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    travel: "viajes de trabajo",
    fleet: "coches de empresa",
    tax: "impuestos",
  },
  enums: {
    status: {
      withdrawn: "Retirado",
      requested: "Pendiente de aprobación",
      approved: "Aprobado",
      rejected: "Rechazado",
      settled: "Liquidado",
    },
    transport: {
      companyVehicle: "Coche de empresa",
      privateCar: "Coche propio",
      publicTransport: "Tren, autobús o avión",
      other: "Otro",
    },
    decision: {
      approve: "Aprobar el viaje",
      reject: "Rechazar el viaje",
    },
    tripPurpose: {
      business: "Profesional",
      private: "Particular",
    },
    fuel: {
      petrol: "Gasolina",
      diesel: "Diésel",
      hybrid: "Híbrido",
      plugInHybrid: "Híbrido enchufable",
      electric: "Eléctrico",
      gas: "Gas (GLP, GNC)",
    },
    issue: {
      gap: "Faltan km entre dos trayectos",
      overlap: "Dos trayectos declaran los mismos km",
      order: "Dos trayectos están en el orden equivocado",
    },
    tripChange: {
      corrected: "Corregido",
      cancelled: "Anulado",
    },
    ownership: {
      bought: "Comprado",
      leased: "En leasing",
      rented: "Alquilado",
      private: "Particular",
    },
    distanceWay: {
      both: "Ida y vuelta",
      oneWay: "Solo ida, cuenta doble",
    },
  },
  fields: {
    companyId: "Empresa",
    employeeId: "Empleado que viaja",
    employeeIdHelp: "Deja el campo vacío para registrar el viaje a tu nombre.",
    status: "Estado",
    purpose: "Motivo del viaje",
    destination: "Destino",
    destinationCountry: "País de destino",
    destinationCountryHelp: "Código de dos letras, por ejemplo DE o SK.",
    departAt: "Salida",
    returnAt: "Regreso",
    transport: "Medio de transporte",
    vehicleId: "Coche",
    distanceKm: "Kilómetros recorridos",
    breakfasts: "Desayunos incluidos",
    lunches: "Comidas incluidas",
    dinners: "Cenas incluidas",
    mealsHelp:
      "Las comidas que paga la empresa o el anfitrión reducen la dieta.",
    foreignDailyRate: "Dieta en el extranjero",
    foreignDailyRateHelp:
      "Importe por día completo en el país de destino según la tabla oficial. Obligatorio en viajes al extranjero.",
    advance: "Anticipo entregado",
    decision: "Decisión",
    note: "Nota",
    perDiemAccountId: "Cuenta de dietas",
    mileageAccountId: "Cuenta de kilometraje",
    accountHelp:
      "Deja el campo vacío para que el contable elija la cuenta al registrar el asiento.",
    orderNumber: "Viaje",
    perDiem: "Dietas",
    mileage: "Compensación por kilometraje (coche particular)",
    total: "Total",
    netDue: "Pendiente de pagar al empleado",
    expenseReport: "Nota de gastos",
    days: "Días",
    day: "Día",
    hours: "Horas",
    allowance: "Dieta",
    mealCut: "Descuento por comidas",
    amount: "Importe",
    profileId: "Normas del país",
    legalBasis: "Base legal",
    currency: "Moneda",
    orders: "Viajes",
    assetId: "Activo en la contabilidad",
    plate: "Matrícula",
    fuel: "Combustible",
    powerKw: "Potencia (kW)",
    engineCc: "Cilindrada (cm³)",
    firstRegistration: "Primera matriculación",
    annualTaxBase: "Impuesto anual según la tabla de tramos",
    annualTaxBaseHelp:
      "Importe anual para este motor según la tabla oficial, antes de ajustes por antigüedad y combustible.",
    businessUseFrom: "Uso profesional desde",
    businessUseTo: "Uso profesional hasta",
    from: "Origen",
    to: "Destino",
    driverEmployeeId: "Conductor",
    travelOrderId: "Viaje de trabajo",
    tripDate: "Fecha",
    odometerStart: "Cuentakilómetros al inicio",
    odometerEnd: "Cuentakilómetros al final",
    tripPurpose: "Tipo de trayecto",
    route: "Ruta",
    fuelLitres: "Combustible (litros)",
    fuelCost: "Coste del combustible",
    km: "Km",
    trips: "Trayectos",
    businessKm: "Km profesionales",
    privateKm: "Km particulares",
    businessShare: "Porcentaje profesional",
    consumption: "Litros cada 100 km",
    findings: "Revisión del cuentakilómetros",
    vehicleName: "Coche",
    taxYear: "Ejercicio fiscal",
    advancesPaid: "Pagos a cuenta ya realizados",
    months: "Meses de uso",
    agePercent: "Ajuste por antigüedad (%)",
    fuelPercent: "Ajuste por combustible (%)",
    exempt: "Exento",
    missingBase: "Falta el importe anual",
    tax: "Impuesto",
    totalTax: "Impuesto del año",
    balance: "Pendiente de pago",
    dueDate: "Vencimiento",
    frequency: "Pagos a cuenta el próximo año",
    instalments: "Plazos de pago a cuenta",
    number: "N.º",
    savedAt: "Guardado",
    odometer: "Cuentakilómetros",
    occasion: "Cliente o motivo",
    name: "Marca y modelo",
    ownership: "Cómo lo tienes",
    firstOdometer: "Cuentakilómetros",
    firstOdometerHelp: "El libro de ruta empieza aquí.",
    firstOdometerOn: "Leído el",
    assetIdHelp: "Solo para un coche comprado. Puedes enlazarlo más tarde.",
    distanceWay: "Los kilómetros son de",
  },
  frequency: {
    NONE: "Sin pagos a cuenta",
    QUARTERLY: "Trimestral",
    MONTHLY: "Mensual",
  },
  list: {
    search: "Buscar por lugar, persona o número de viaje",
    from: "De viaje desde",
    to: "De viaje hasta",
    title: "Viajes de trabajo",
    titleShort: "Viajes",
    description:
      "Cada viaje de trabajo con su aprobación, dietas, kilometraje y liquidación.",
    success: "Viajes cargados",
    empty: "Aún no hay viajes de trabajo.",
  },
  get: {
    waitsFor: "Pendiente de que lo apruebe {{names}}",
    noApprover:
      "Nadie más en esta empresa puede aprobar el viaje todavía. Añade a otra persona como propietaria o administradora, o asigna un responsable a quien viaja.",
    howPaid:
      "Después del viaje, pulsa «Liquidar». Las dietas y los recibos se envían juntos y se pagan.",
    approvers: "Puede aprobar",
    decidedBy: "Decidido por",
    decidedOn: "Decidido el",
    approvedBy: "Aprobado por {{name}} el {{date}}",
    rejectedBy: "Rechazado por {{name}} el {{date}}",
    addReceipt: "Añadir un recibo",
    openTrip: "Abrir viaje",
    loggedDistance: "Distancia en el registro",
    noLoggedDistance: "Aún no hay trayectos registrados",
    companyCarHelp:
      "El coche de empresa no da derecho a compensación por kilometraje.",
    title: "Viaje de trabajo",
    titleShort: "Viaje",
    description:
      "Un viaje de trabajo con su aprobación, dietas, kilometraje e informe de gastos.",
    success: "Viaje cargado",
    trip: "El viaje",
    back: "Atrás",
    meals: "Comidas incluidas",
    mealCounts:
      "Desayunos: {{breakfasts}}, almuerzos: {{lunches}}, cenas: {{dinners}}",
    onTheWay: "En camino",
    howPaidLater:
      "Cuando aprueben el viaje, lo liquidas en esta página. Las dietas y los recibos se pagan juntos.",
    driveRecorded: "{{km}} km apuntados en el libro de ruta",
  },
  create: {
    time: "Hora",
    needDateAndTime: "Elige una fecha y escribe una hora.",
    needDate: "Elige una fecha.",
    needTime: "Escribe una hora, por ejemplo 08:30.",
    badTime: "Esto no es una hora. Escríbela así: 08:30.",
    clock: "{{label}} (hora en formato de 24 horas)",
    title: "Solicitar un viaje de trabajo",
    titleShort: "Nuevo viaje",
    description:
      "Di adónde y cuándo. Debajo ves al momento cuánto se devuelve.",
    success: "Viaje solicitado",
    submit: "Solicitar aprobación",
    more: "Comidas pagadas, anticipo",
    forMe: "Yo",
    tooManyMeals: "Más que los días del viaje ({{days}}).",
    noCar: "Sin libro de ruta",
  },
  update: {
    title: "Cambiar el viaje de trabajo",
    titleShort: "Cambiar",
    description:
      "Corrige las fechas, el lugar o el medio de transporte. Después hay que aprobar el viaje de nuevo.",
    success: "Viaje cambiado",
    submit: "Guardar y pedir aprobación",
  },
  withdraw: {
    receiptsStay:
      "Los recibos guardados quedan como borrador en tus gastos. Si pagaste algo de todos modos, envíalos desde allí.",
    title: "Retirar el viaje de trabajo",
    titleShort: "Retirar",
    description: "El viaje ya no se hace. Queda en la lista como retirado.",
    success: "Viaje retirado",
    submit: "Retirar el viaje",
  },
  decide: {
    title: "Aprobar o rechazar un viaje",
    titleShort: "Aprobar o rechazar",
    description:
      "Antes del viaje decide el responsable del empleado, un propietario o un administrador. Nadie aprueba su propio viaje.",
    success: "Decisión guardada",
    submit: "Guardar decisión",
  },
  settle: {
    title: "Liquidar un viaje de trabajo",
    titleShort: "Liquidar",
    description:
      "Comprueba lo que pasó de verdad: regreso, km y comidas. La suma de abajo cambia al momento.",
    success: "Viaje liquidado",
    submit: "Liquidar el viaje",
    openReport: "Abrir la nota de gastos",
    meals: "Comidas que no pagaste",
    accounts: "Cuentas para la contabilidad",
  },
  vehicle: {
    title: "Añadir un coche",
    titleShort: "Coche",
    description:
      "Basta con el modelo, la matrícula y los kilómetros. Después apuntas el primer trayecto.",
    success: "Coche guardado",
    submit: "Guardar el coche",
    editTitle: "Editar el coche",
    more: "Impuesto de circulación y contabilidad",
  },
  logbook: {
    check: "Aquí algo no cuadra todavía",
    gapText:
      "Faltan {{km}} km entre los trayectos del {{first}} y del {{second}} (de {{from}} a {{to}} km).",
    overlapText:
      "Los trayectos del {{first}} y del {{second}} incluyen los mismos km, de {{from}} a {{to}}.",
    showMore: "Ver {{count}} más",
    chooseVehicle: "Elige un coche",
    noVehicles: "Todavía no hay ningún coche",
    periodFrom: "Inicio del periodo",
    periodTo: "Fin del periodo",
    title: "Libro de ruta",
    titleShort: "Libro de ruta",
    description:
      "Cada trayecto con sus lecturas del cuentakilómetros. Elige un coche, apunta un trayecto o abre uno para corregirlo.",
    success: "Libro de ruta cargado",
    show: "Ver libro de ruta",
    emptyCar: "Aún no hay ningún trayecto de este coche.",
    empty: "No hay trayectos de este coche en este periodo.",
    noFindings: "Las lecturas del cuentakilómetros cuadran.",
    chooseCar: "Elige un coche",
    orderText:
      "En el cuentakilómetros, el trayecto del {{second}} va después del trayecto del {{first}} (en {{to}} km), pero su fecha es anterior. Hay una fecha o una lectura mal.",
    enterMissing: "Registrar el trayecto que falta",
    nothingFound: "Ningún trayecto coincide con la búsqueda.",
    search: "Buscar por lugar, cliente, conductor o fecha",
    driveCount: "Trayectos: {{count}}",
    lastReading: "Última lectura",
    noReading: "Todavía sin datos",
    noFuel: "Sin repostajes registrados",
    noDriver: "Conductor sin indicar",
    cancelled: "Anulado",
    corrected: "corregido",
    downloadCsv: "Descargar para Excel",
    copyCsv: "Copiar como tabla",
    copiedCsv: "Copiado",
    copyFailed: "No se ha podido copiar. Inténtalo de nuevo.",
    firstReading: "primera lectura",
    gapFirst:
      "Entre la primera lectura ({{from}} km el {{first}}) y el trayecto del {{second}} faltan {{km}} km.",
    askForCar:
      "Pide al propietario, a un administrador o a contabilidad que lo añada.",
    period: "Periodo",
  },
  trip: {
    routeHelp: "De dónde a dónde, por ejemplo Madrid - Valencia - Madrid.",
    chooseDate: "Elegir fecha",
    noOrder: "Sin viaje de trabajo",
    linkHelp:
      "Para un trayecto de trabajo, elige un viaje que coincida con el vehículo, la fecha y el conductor. También puedes registrar el trayecto desde el propio viaje.",
    orderIneligible:
      "El viaje de trabajo no coincide con el trayecto. Comprueba el vehículo, la fecha y el conductor.",
    savedWithoutOrder:
      "El trayecto se ha guardado en el registro sin vincularlo a un viaje de trabajo.",
    title: "Registrar un trayecto",
    titleShort: "Nuevo trayecto",
    description:
      "Empieza por la fecha. Si el libro conoce la lectura de ese día, ya aparece.",
    success: "Trayecto guardado",
    submit: "Guardar el trayecto",
    fuel: "Repostaje en este trayecto",
    occasionHelp:
      "A quién visitaste o para qué fue el trayecto, por ejemplo: García S.L., reparación.",
    readNone:
      "Este coche aún no tiene trayectos. Lee las dos cifras en el cuentakilómetros.",
    readFirst:
      "No hay ningún trayecto antes de este día. El siguiente empieza en {{km}} km ({{date}}), así que este acaba ahí como muy tarde. Escribe lo que marcaba el coche al salir.",
    readClash:
      "Las lecturas de antes y después no cuadran: {{beforeKm}} km el {{before}}, pero {{afterKm}} km el {{after}}. Escribe lo que marcaba el coche y corrige después el trayecto equivocado.",
    readBefore: "Antes el coche marcaba {{km}} km ({{date}}).",
    readAfter: "El trayecto siguiente empieza en {{km}} km ({{date}}).",
    distance: "Tu trayecto: {{km}} km.",
    fitBefore: "El {{date}} el coche ya marcaba {{km}} km",
    fitAfter: "El {{date}} el coche solo marcaba {{km}} km",
    fitHelp:
      "El trayecto no encaja en ese día. Revisa la fecha y las lecturas, o usa la lectura que corresponde.",
    useStart: "Empezar en {{km}} km",
    useEnd: "Terminar en {{km}} km",
    saveAnyway: "Las lecturas son correctas, guardar así",
    saveAnywayHelp:
      "Correcto, por ejemplo, si se cambió el cuentakilómetros. El libro seguirá mostrando la contradicción.",
    openCar: "Abrir el coche",
    endBelowStart: "Es menos que al inicio ({{km}} km). Revisa las cifras.",
    longDrive: "Serían {{km}} km en un solo trayecto. Revisa las cifras.",
  },
  motorTax: {
    title: "Impuesto de circulación",
    titleShort: "Impuesto de circulación",
    description:
      "Impuesto anual de los coches de empresa de uso profesional, con ajustes por antigüedad y combustible, saldo tras los pagos a cuenta y pagos a cuenta del año siguiente.",
    success: "Impuesto calculado",
    submit: "Calcular",
    noVehicles: "Este año no se usó ningún coche de empresa para trabajo.",
    missingBase:
      "A algunos coches les falta el importe anual de la tabla de tramos. Añádelo en la ficha de cada coche antes de presentar la declaración.",
    incomplete:
      "No incluidos: {{names}}. Indica en el coche el combustible, la primera matriculación y el inicio del uso profesional.",
  },
  draft: {
    title: "Borrador para revisar",
    notice:
      "Los importes y las normas del perfil del país son provisionales. Pide a tu gestor o asesor fiscal que los revise antes de pagar o presentar nada.",
  },
  errors: {
    vehicleHasDrives:
      "Ya hay trayectos con este coche en el libro de ruta. El coche de este viaje ya no se puede cambiar.",
    validation: {
      title: "Revisa los datos",
      description: "Faltan campos o no son válidos.",
    },
    network: {
      title: "Problema de conexión",
      description: "La solicitud no llegó al servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para gestionar viajes de trabajo.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "Tu rol en esta empresa no permite esta acción.",
    },
    notFound: {
      title: "No encontrado",
      description:
        "El viaje, el coche o la empresa no existe o no tienes acceso.",
    },
    server: {
      title: "Error del servidor",
      description: "Algo falló por nuestra parte. Inténtalo en un momento.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Ocurrió algo inesperado.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta primero tus cambios.",
    },
    conflict: {
      title: "Conflicto",
      description:
        "El registro cambió mientras tanto. Recarga la página e inténtalo de nuevo.",
    },
    notConfigured:
      "Aún faltan las normas de viaje para {{country}}. Pide a tu gestor que las añada al perfil del país.",
    notConfiguredCurrency:
      "Las normas de viaje solo valen para contabilidades en {{currency}}.",
    motorTaxNotFiled:
      "En este país las empresas no presentan declaración; la administración liquida el impuesto por cada vehículo.",
    noEmployee:
      "No tienes ficha de empleado en esta empresa. Pide a Recursos Humanos que vincule tu cuenta.",
    employeeInvalid: "Esta persona no es un empleado activo de la empresa.",
    notSelfService:
      "Solo propietarios, administradores y contables registran viajes para otros.",
    returnBeforeDeparture: "El regreso debe ser posterior a la salida.",
    foreignRateMissing:
      "Para este viaje al extranjero, indica el importe por día completo en {{country}} según la tabla oficial.",
    vehicleRequired: "Elige el coche de empresa para este viaje.",
    vehicleInvalid: "Este coche no es de la empresa o no encaja con el viaje.",
    wrongStatus:
      "Este viaje está en estado {{status}} y no se puede cambiar así.",
    ownTrip: "Nadie aprueba su propio viaje.",
    notApprover:
      "Solo el responsable del empleado, un propietario o un administrador decide sobre un viaje.",
    accountInvalid: "Esta cuenta no existe en el plan contable de la empresa.",
    odometerOrder: "La lectura final no puede ser menor que la inicial.",
    orderInvalid: "Este viaje de trabajo no pertenece a la empresa.",
    driveCancelled: "Este trayecto ya está anulado.",
    notYourDrive:
      "Solo pueden cambiarlo el conductor, quien lo registró y contabilidad.",
    nothingChanged: "Todavía no hay cambios. Cambia primero un dato.",
    driveBefore:
      "El {{date}} el coche ya marcaba {{km}} km. Revisa la fecha y la lectura inicial, o confirma que las lecturas son correctas.",
    driveAfter:
      "El {{date}} el coche solo marcaba {{km}} km. Revisa la fecha y la lectura final, o confirma que las lecturas son correctas.",
    firstOdometerRequired: "Indica lo que marca el cuentakilómetros.",
    assetInvalid: "Este activo no es de la empresa.",
    assetTaken: "Este activo ya está enlazado con otro coche.",
    distanceRequired:
      "Indica los kilómetros recorridos. De ellos depende la compensación.",
  },
  drive: {
    title: "Trayecto",
    titleShort: "Trayecto",
    description:
      "Un trayecto del libro con sus lecturas, lo que no cuadra y todos los cambios.",
    success: "Trayecto cargado",
    openOn: "Abrir el trayecto del {{date}}",
    enteredBy: "Registrado por",
    enteredOn: "Registrado el",
    history: "Historial",
    enteredEvent: "Registrado por {{name}}",
    correctedEvent: "Corregido por {{name}}",
    cancelledEvent: "Anulado por {{name}}",
    because: "Motivo: {{reason}}",
    nothing: "Sin indicar",
    unknownPerson: "una cuenta eliminada",
    cancelledTitle: "Este trayecto está anulado",
    cancelledHelp:
      "Sigue en el libro para Hacienda y ya no cuenta en ningún total.",
  },
  driveUpdate: {
    title: "Corregir un trayecto",
    titleShort: "Corregir",
    description:
      "Cambia lo que esté mal y di por qué. Los datos anteriores siguen visibles en el historial.",
    success: "Trayecto corregido",
    submit: "Guardar la corrección",
    reason: "¿Por qué lo cambias?",
    reasonHelp:
      "Hacienda quiere verlo, por ejemplo: error al teclear la lectura final.",
  },
  driveCancel: {
    title: "Anular un trayecto",
    titleShort: "Anular",
    description:
      "Para un trayecto que no existió o está dos veces. Sigue en el libro como anulado y ya no cuenta.",
    success: "Trayecto anulado",
    submit: "Anular el trayecto",
    reason: "¿Por qué lo anulas?",
    reasonHelp: "Por ejemplo: registrado dos veces.",
  },
  payback: {
    column: "A devolver",
    you: "Te devuelven {{amount}}",
    person: "{{name}} recupera {{amount}}",
    someone: "Por este viaje se devuelven {{amount}}",
    nothing: "Por ahora no se devuelve nada por este viaje",
    giveBack: "{{amount}} del anticipo vuelven a la empresa",
    cancelled: "Este viaje no se hace, así que no se paga nada",
    day: "Dieta del {{day}}",
    hours: "{{hours}} h de viaje",
    tooShort: "demasiado corto para una dieta",
    mealCut: "{{allowance}} menos {{cut}} por comidas ya pagadas",
    perKm: "{{km}} km a {{rate}} cada uno",
    receiptOf: "Recibo del {{day}}",
    companyPaid: "lo pagó la empresa, no suma",
    advance: "Anticipo ya pagado",
    sum: "Total a devolver",
    owed: "Vuelve a la empresa",
    waiting: "Indica salida y regreso y verás aquí cuánto se devuelve.",
    receiptsLater:
      "Hotel, billetes y taxi se suman aparte. Los recibos los añades en la página del viaje.",
    receiptHint:
      "¿Has pagado hotel, billete o taxi? Añade el recibo y se suma.",
    basis:
      "Calculado según: {{basis}}. Pide a tu gestor que revise los importes antes de pagar.",
    distanceMissing: "Indica los kilómetros y la compensación se suma aquí.",
  },
  next: {
    draftTitle: "Falta un paso: enviarlo",
    draftHelp:
      "Abre la nota de gastos y envíala. Cuando la aprueben, se paga el dinero.",
    submitted: "Enviado. Pendiente de aprobación",
    approved: "Aprobado. Lo siguiente es el pago",
    paid: "El dinero ya está pagado",
  },
};
