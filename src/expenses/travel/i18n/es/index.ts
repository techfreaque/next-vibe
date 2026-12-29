import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    travel: "viajes de trabajo",
    fleet: "coches de empresa",
    tax: "impuestos",
  },
  enums: {
    status: {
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
    },
  },
  fields: {
    companyId: "Empresa",
    employeeId: "Empleado que viaja",
    employeeIdHelp: "Déjelo vacío para registrar el viaje a su nombre.",
    status: "Estado",
    purpose: "Motivo del viaje",
    destination: "Destino",
    destinationCountry: "País de destino",
    destinationCountryHelp: "Código de dos letras, por ejemplo DE o SK.",
    departAt: "Salida",
    returnAt: "Regreso",
    transport: "Medio de transporte",
    vehicleAssetId: "Coche de empresa",
    distanceKm: "Distancia (km)",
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
      "Déjelo vacío y el contable elegirá la cuenta al contabilizar.",
    orderNumber: "Viaje",
    perDiem: "Dietas",
    mileage: "Kilometraje",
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
    assetId: "Coche del registro de activos",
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
    travelOrderId: "Orden de viaje",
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
  },
  frequency: {
    NONE: "Sin pagos a cuenta",
    QUARTERLY: "Trimestral",
    MONTHLY: "Mensual",
  },
  list: {
    title: "Viajes de trabajo",
    titleShort: "Viajes",
    description:
      "Cada viaje de trabajo con su aprobación, dietas, kilometraje y liquidación.",
    success: "Viajes cargados",
    empty: "Aún no hay viajes de trabajo.",
  },
  get: {
    title: "Viaje de trabajo",
    titleShort: "Viaje",
    description:
      "Un viaje de trabajo con su aprobación, dietas, kilometraje e informe de gastos.",
    success: "Viaje cargado",
    trip: "El viaje",
    money: "Cuánto cuesta",
    openTraveller: "Abrir la ficha del viajero",
    back: "Atrás",
  },
  create: {
    title: "Solicitar un viaje de trabajo",
    titleShort: "Nuevo viaje",
    description:
      "Indique adónde y cuándo. Las dietas y el kilometraje se estiman según las normas de su país.",
    success: "Viaje solicitado",
    submit: "Solicitar aprobación",
    more: "Comidas incluidas y anticipo",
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
      "Indique la hora real de regreso, los km y las comidas. Se crea la nota de gastos con dietas y kilometraje; añada allí los tiques de hotel y transporte.",
    success: "Viaje liquidado",
    submit: "Liquidar el viaje",
    openReport: "Abrir la nota de gastos",
    meals: "Comidas que no pagó usted",
    accounts: "Cuentas para la contabilidad",
  },
  vehicle: {
    title: "Registrar un coche de empresa",
    titleShort: "Coche de empresa",
    description:
      "Añada matrícula, motor y primera matriculación a un coche del registro de activos. El libro de ruta y el impuesto de circulación usan estos datos.",
    success: "Coche guardado",
    submit: "Guardar coche",
  },
  logbook: {
    title: "Libro de ruta",
    titleShort: "Libro de ruta",
    description:
      "Cada trayecto de un coche de empresa con lecturas del cuentakilómetros, porcentaje profesional y repostajes.",
    success: "Libro de ruta cargado",
    show: "Ver libro de ruta",
    empty: "Aún no hay trayectos para este coche.",
    noFindings: "Las lecturas del cuentakilómetros cuadran.",
    chooseCar: "Elija un coche de empresa para ver sus viajes.",
  },
  trip: {
    title: "Registrar un trayecto",
    titleShort: "Nuevo trayecto",
    description:
      "Una línea por trayecto: fecha, ruta, lecturas del cuentakilómetros y combustible. La lectura inicial debe coincidir con la final del trayecto anterior.",
    success: "Trayecto registrado",
    submit: "Registrar trayecto",
    finding:
      "Revise el cuentakilómetros: {{km}} km no cuadran con el trayecto anterior.",
    fuel: "Combustible repostado en este viaje",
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
      "A algunos coches les falta el importe anual de la tabla de tramos. Añádalo en el coche antes de presentar.",
  },
  draft: {
    title: "Borrador para revisar",
    notice:
      "Importes y normas son un borrador del perfil del país. Su gestor o asesor fiscal los revisa antes de pagar o presentar nada.",
  },
  errors: {
    validation: {
      title: "Revise los datos",
      description: "Faltan campos o no son válidos.",
    },
    network: {
      title: "Problema de conexión",
      description: "La solicitud no llegó al servidor. Inténtelo de nuevo.",
    },
    unauthorized: {
      title: "Inicie sesión",
      description: "Inicie sesión para gestionar viajes de trabajo.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "Su rol en esta empresa no lo permite.",
    },
    notFound: {
      title: "No encontrado",
      description: "Este viaje, coche o empresa no existe o no le pertenece.",
    },
    server: {
      title: "Error del servidor",
      description: "Algo falló por nuestra parte. Inténtelo en un momento.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Ocurrió algo inesperado.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarde o descarte primero sus cambios.",
    },
    conflict: {
      title: "Conflicto",
      description:
        "El registro cambió mientras tanto. Recargue e inténtelo de nuevo.",
    },
    notConfigured:
      "Las normas de viaje para {{country}} aún no están configuradas. Pida a su gestor que las añada al perfil del país.",
    notConfiguredCurrency:
      "Las normas de viaje solo valen para contabilidades en {{currency}}.",
    motorTaxNotFiled:
      "En este país las empresas no presentan declaración; la administración liquida el impuesto por cada vehículo.",
    noEmployee:
      "No tiene ficha de empleado en esta empresa. Pida a RR. HH. que la vincule a su cuenta.",
    employeeInvalid: "Esta persona no es un empleado activo de la empresa.",
    notSelfService:
      "Solo propietarios, administradores y contables registran viajes para otros.",
    returnBeforeDeparture: "El regreso debe ser posterior a la salida.",
    foreignRateMissing:
      "Es un viaje al extranjero. Indique el importe por día completo para {{country}} según la tabla oficial.",
    vehicleRequired: "Elija el coche de empresa para este viaje.",
    vehicleInvalid:
      "Este coche no figura en el registro de activos de la empresa.",
    wrongStatus:
      "Este viaje está en estado {{status}} y no se puede cambiar así.",
    ownTrip: "Nadie aprueba su propio viaje.",
    notApprover:
      "Solo el responsable del empleado, un propietario o un administrador decide sobre un viaje.",
    accountInvalid: "Esta cuenta no existe en el plan contable de la empresa.",
    odometerOrder: "La lectura final no puede ser menor que la inicial.",
    vehicleNotRegistered:
      "Registre primero este coche (matrícula, motor, primera matriculación).",
    orderInvalid: "Esta orden de viaje no pertenece a la empresa.",
  },
};
