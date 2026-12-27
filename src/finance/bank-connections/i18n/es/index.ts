import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  possibleDuplicateBookings:
    "Los movimientos podrían coincidir con una importación anterior. Revisa la cuenta bancaria contable antes de reintentar. No se guardó ningún movimiento.",
  privacyBeforeImport:
    "Configura la privacidad antes de previsualizar o importar movimientos.",
  previewResult: "Resultado de la vista previa",
  importResult: "Resultado de la importación",
  bookingDay: "Fecha contable {{date}}",
  bookingWindow: "Período contable del {{from}} al {{to}}",
  providerBookings: "Movimientos del proveedor revisados",
  eligibleBookings: "Movimientos empresariales admitidos",
  savedBookings: "Contabilizados",
  previewPrivacyResult:
    "Los movimientos descartados no cumplían tus reglas de privacidad. Al guardar se buscan facturas coincidentes. Las coincidencias ambiguas quedan sin vincular.",
  importPrivacyResult:
    "Los movimientos descartados no cumplían tus reglas de privacidad. Las coincidencias ambiguas con facturas quedan sin vincular.",
  setup: "Configurar la conexión bancaria",
  setupHint:
    "Guarda la cuenta contable y la fecha de inicio y configura la privacidad. La configuración no lee operaciones.",
  privacyAction: "Configurar la privacidad",
  privacyRequired:
    "Guarda las opciones de privacidad antes de leer las operaciones bancarias.",
  setupSaved:
    "Conexión guardada. Ya puede definir las reglas para los proveedores.",
  supplierTotals: "Totales por proveedor identificado en el período",
  errors: {
    validation: {
      title: "Revisa los datos",
      description:
        "Selecciona una empresa y una cuenta bancaria activa que admita asientos en su moneda.",
    },
    network: {
      title: "Error de red",
      description: "Comprueba la conexión e inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Acceso requerido",
      description: "Inicia sesión para conciliar extractos bancarios.",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "Tu rol en la empresa no permite esta acción.",
    },
    notFound: {
      title: "Cuenta o movimiento no disponible",
      description: "Comprueba la empresa y la cuenta bancaria seleccionadas.",
    },
    server: {
      title: "No se pudo completar la operación bancaria",
      description:
        "Inténtalo de nuevo. Si la operación falla, los datos quedan intactos.",
    },
    unknown: {
      title: "Error bancario inesperado",
      description: "Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tus cambios siguen en el formulario.",
    },
    conflict: {
      title: "Conflicto de conciliación",
      description: "Actualiza el extracto y revisa el asiento seleccionado.",
    },
  },
  maintenance: "Mantenimiento de conexiones bancarias",
  maintenanceHint:
    "Elimina los datos privados caducados, avisa a los titulares antes de que caduque el consentimiento y actualiza las conexiones activadas.",
  completed: "Conexiones actualizadas",
  failedFeeds: "Conexiones por revisar",
  notified: "Recordatorios enviados",
  syncEnabled: "Sincronización bancaria diaria activa",
  matchedOnly:
    "Conservar solo los movimientos que cumplan las reglas de proveedores",
  discardedCount: "Descartados",
  autoMatched: "Conciliados con facturas",
  discardHint:
    "Si lo activa, los movimientos sin regla de empresa se descartan sin dejar rastro. Déjelo desactivado: esperan 30 días en la bandeja de revisión.",
  company: "Empresa",
  account: "Cuenta bancaria del libro mayor",
  start: "Primer día contable",
  daily: "Sincronizar a diario",
  connect: "Conectar banco",
  review: "Revisar movimientos",
  held: "Pendiente de revisión",
  privateCount: "Privados",
  connected:
    "La primera importación empieza ahora. Trae hasta un año de movimientos contabilizados mientras el banco aún los ofrece.",
  failed: "No se pudo completar la conexión. Vuelva a conectar el banco.",
  consentFailure: {
    attemptUnavailable:
      "Este enlace de acceso al banco caducó o ya se usó. Elija Conectar banco para empezar de nuevo.",
    denied:
      "El acceso al banco se canceló o se rechazó. Elija Conectar banco para intentarlo otra vez.",
    noLinkedAccounts:
      "El acceso al banco funcionó, pero no llegó ninguna cuenta. Si el banco muestra una lista de cuentas, marque al menos una. Si no la muestra, un administrador debe vincular antes este banco a la aplicación de Enable Banking (Control Panel, Link accounts). Después vuelva a conectar.",
    forbidden:
      "Solo un administrador de la empresa puede conectar un banco. Pídaselo a un administrador.",
    ledgerAccountUnavailable:
      "La cuenta bancaria contable elegida está inactiva o ya no admite asientos. Elija una cuenta activa y vuelva a conectar.",
    bankMismatch:
      "El banco confirmó otro banco u otro tipo de cuenta distinto del elegido. Elija exactamente ese banco y Personal o Empresa, y vuelva a conectar.",
    consentExpired:
      "El acceso que concedió el banco ya terminó. Vuelva a conectar para obtener un nuevo consentimiento.",
    providerUnavailable:
      "El banco o Enable Banking no respondió. Espere unos minutos y vuelva a conectar.",
    providerRejected:
      "Enable Banking rechazó la respuesta del banco. Vuelva a conectar. Si falla dos veces, escriba a soporte con la hora del intento.",
    applicationAccessDenied:
      "Enable Banking denegó el acceso a esta aplicación. Revise el estado de la aplicación y vuelva a conectar.",
    invalidSession:
      "El banco envió datos de cuenta que no pudimos leer. Hemos registrado la causa. Escriba a soporte con la hora del intento.",
    unexpected:
      "No se pudo guardar la conexión. Hemos registrado la causa. Inténtelo de nuevo en unos minutos.",
  },
  check: "Probar el servicio de conexión bancaria",
  active: "La aplicación está activa para consultar cuentas.",
  inactive:
    "El acceso de la aplicación a la información de cuentas está inactivo.",
  appUnavailable: "Estado de la aplicación no disponible.",
  linking:
    "Conecte un banco para importar sus movimientos contabilizados. Lo de empresa va a su contabilidad, lo desconocido espera su revisión.",
  pick: "Seleccione una cuenta para ver la vista previa de los movimientos contabilizados.",
  finishPeriod: "Cerrar este período",
  apply: "Importar movimientos",
  previewAction: "Vista previa",
  dailyHint:
    "Seleccione la fecha de inicio y revise los proveedores identificados antes de importar.",
  importFile: "Importar un archivo",
  title: "Cuentas bancarias conectadas",
  description: "Su banco envía aquí los movimientos nuevos por sí solo.",
  select: "Seleccione una conexión bancaria",
  preview: "Solo vista previa",
  sync: "Sincronizar movimientos bancarios",
  connection: "Conexión bancaria",
  consentUntil: "Consentimiento válido hasta",
  period: "Período contable",
  imported: "Importados",
  skipped: "Ya importados",
  unavailable:
    "La conexión bancaria no está disponible. Revise la conexión y los permisos de la cuenta.",
  consent:
    "El consentimiento ha caducado. Renuévelo en el banco antes de sincronizar.",
  rateLimit: "El banco está ocupado. Vuelva a intentarlo más tarde.",
  invalidResponse:
    "El banco devolvió un extracto incompleto. Se conserva la fecha del último avance.",
  windowTooLarge:
    "El período contiene demasiados movimientos. Importe un extracto más corto.",
  empty: "No hay cuentas bancarias conectadas",
  noBookings: "No hay movimientos en este período.",
  newBookings: "Movimientos nuevos",
  through: "Último día importado",
  viewTransactions: "Ver transacciones importadas",
  connectedTitle: "Banco conectado",
  failedTitle: "Banco sin conectar",
  connectAgain: "Volver a conectar",
  bookedInto: "Se contabiliza en {{account}}",
  notInBooks: "Aún no está en su contabilidad",
  mapHint:
    "Elija la cuenta bancaria contable en la que se registra esta cuenta. La importación empieza justo después.",
  mapAction: "Contabilizar en esta cuenta",
  importFirst: "Importar historial",
  importNew: "Importar movimientos nuevos",
  importRunning: "Importando movimientos contabilizados desde el {{date}}…",
  importRunningNew: "Importando movimientos nuevos…",
  importRunningHint: "Tarda hasta un minuto. Puede quedarse en esta página.",
  importFailed: "Importación detenida",
  nextReview:
    "Siguiente: clasifique como empresa o privado los movimientos que sus reglas no reconocieron ({{count}}).",
  nextMatch:
    "Siguiente: concilie los movimientos abiertos con facturas ({{count}}).",
  nextDone:
    "Todos los movimientos importados están conciliados. Los nuevos llegan con la próxima importación.",
  reviewAction: "Revisar ahora ({{count}})",
  matchAction: "Conciliar movimientos ({{count}})",
  balances: {
    title: "Control del saldo bancario",
    titleShort: "Control de saldo",
    description:
      "Compara el saldo que informa su banco con su contabilidad, día a día. Los pagos privados solo cuentan como total diario.",
    from: "Desde",
    to: "Hasta",
    feeds: "Cuentas bancarias",
    rangeInvalid:
      "Elija una fecha de inicio anterior a la final, con 400 días de diferencia como máximo.",
    booksInto: "Se contabiliza en {{account}}",
    latest: "Saldo bancario {{amount}} el {{date}}",
    types: {
      CLBD: "Saldo al cierre del día",
      ITBD: "Contabilizado hasta ahora ese día",
      XPCD: "Incluye pagos aún pendientes",
    },
    noBalance:
      "Todavía no hay saldo guardado. La próxima sincronización con el banco lo lee.",
    needTwo:
      "El control empieza cuando hay saldos de dos días distintos. La sincronización diaria guarda uno cada día.",
    mismatchSummary:
      "Días con diferencia: {{count}}. Ese día falta un asiento o hay uno incorrecto.",
    allMatch: "Todos los días cuadran. Banco y contabilidad coinciden.",
    table: "Control diario del saldo de {{name}}",
    columns: {
      day: "Día",
      balance: "Saldo bancario",
      bankChange: "Cambio en el banco",
      ledgerChange: "Contabilizado",
      privateSum: "Privado",
      notBooked: "Sin contabilizar",
      difference: "Resultado",
    },
    total: "{{from}} a {{to}}",
    compact: "Banco {{bank}} · contabilizado {{booked}} · privado {{private}}",
    matches: "Cuadra",
    off: "Diferencia de {{amount}}",
    formula:
      "Cambio en el banco = contabilizado + privado + sin contabilizar. Sin contabilizar son movimientos bancarios sin asiento y pagos que esperan su revisión.",
    noFeeds: "No hay conexión bancaria",
    noFeedsHint:
      "Conecte un banco en Cuentas bancarias. El control empieza con la primera sincronización.",
    openCheck: "Comprobar saldos",
  },
};
