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
    "Conexión guardada. Ya puedes definir las reglas para los proveedores.",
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
    "Si activas esta opción, se descartan los movimientos sin regla de empresa. Si la dejas desactivada, quedan 30 días en la bandeja de revisión.",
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
  failed: "No se pudo completar la conexión. Vuelve a conectar el banco.",
  consentFailure: {
    attemptUnavailable:
      "Este enlace de acceso al banco caducó o ya se usó. Elige «Conectar banco» para empezar de nuevo.",
    denied:
      "El acceso al banco se canceló o se rechazó. Elige «Conectar banco» para intentarlo otra vez.",
    noLinkedAccounts:
      "El banco autorizó el acceso, pero no envió ninguna cuenta. Si muestra una lista, marca al menos una cuenta. Si no, un administrador debe vincular el banco a la aplicación de Enable Banking (Control Panel, Link accounts). Después, vuelve a conectar el banco.",
    forbidden:
      "Solo un administrador de la empresa puede conectar un banco. Pídele que lo conecte.",
    ledgerAccountUnavailable:
      "La cuenta elegida está inactiva o ya no admite asientos. Elige una activa y vuelve a conectar el banco.",
    bankMismatch:
      "El banco confirmó otro banco o tipo de cuenta. Elige el banco y el tipo de cuenta confirmados («Personal» o «Empresa») y vuelve a conectarlo.",
    consentExpired:
      "El permiso de acceso al banco caducó. Vuelve a conectar el banco para autorizar el acceso de nuevo.",
    providerUnavailable:
      "El banco o Enable Banking no respondió. Espera unos minutos y vuelve a conectar el banco.",
    providerRejected:
      "Enable Banking rechazó la respuesta del banco. Vuelve a conectar el banco. Si falla dos veces, escribe a soporte e indica la hora del intento.",
    applicationAccessDenied:
      "Enable Banking denegó el acceso a la aplicación. Revisa su estado y vuelve a conectar el banco.",
    invalidSession:
      "El banco envió datos de cuenta que no pudimos leer. Registramos la causa. Escribe a soporte e indica la hora del intento.",
    unexpected:
      "No se pudo guardar la conexión. Registramos la causa. Inténtalo de nuevo en unos minutos.",
  },
  check: "Probar el servicio de conexión bancaria",
  active: "La aplicación está activa para consultar cuentas.",
  inactive:
    "El acceso de la aplicación a la información de cuentas está inactivo.",
  appUnavailable: "Estado de la aplicación no disponible.",
  linking:
    "Conecta un banco para importar sus movimientos contabilizados. Los de empresa pasan a tu contabilidad. Los demás quedan pendientes de tu revisión.",
  pick: "Elige una cuenta para previsualizar los movimientos contabilizados.",
  finishPeriod: "Cerrar este período",
  apply: "Importar movimientos",
  previewAction: "Vista previa",
  dailyHint:
    "Elige la fecha de inicio y revisa los proveedores identificados antes de importar.",
  importFile: "Importar un archivo",
  title: "Cuentas bancarias conectadas",
  description:
    "Aquí aparecen automáticamente los movimientos nuevos de tu banco.",
  select: "Elige una conexión bancaria",
  preview: "Solo vista previa",
  sync: "Sincronizar movimientos bancarios",
  connection: "Conexión bancaria",
  consentUntil: "Consentimiento válido hasta",
  period: "Período contable",
  imported: "Importados",
  skipped: "Ya importados",
  unavailable:
    "Esta conexión bancaria no está disponible. Revisa la conexión y los permisos de la cuenta.",
  consent:
    "El consentimiento ha caducado. Renuévelo en el banco antes de sincronizar.",
  rateLimit: "El banco está ocupado. Vuelve a intentarlo más tarde.",
  invalidResponse:
    "El banco devolvió un extracto incompleto. Se conserva la fecha del último avance.",
  windowTooLarge:
    "El periodo contiene demasiados movimientos. Importa un extracto más corto.",
  empty: "No hay cuentas bancarias conectadas",
  noBookings: "No hay movimientos en este período.",
  newBookings: "Movimientos nuevos",
  through: "Último día importado",
  viewTransactions: "Ver transacciones importadas",
  connectedTitle: "Banco conectado",
  failedTitle: "Banco sin conectar",
  connectAgain: "Volver a conectar",
  bookedInto: "Se contabiliza en {{account}}",
  notInBooks: "Aún no está en tu contabilidad",
  mapHint:
    "Elige la cuenta del libro mayor donde registrarás estos movimientos. La importación empieza justo después.",
  mapAction: "Contabilizar en esta cuenta",
  importFirst: "Importar historial",
  importNew: "Importar movimientos nuevos",
  importRunning: "Importando movimientos contabilizados desde el {{date}}…",
  importRunningNew: "Importando movimientos nuevos…",
  importRunningHint:
    "La importación tarda hasta un minuto. Puedes quedarte en esta página.",
  importFailed: "Importación detenida",
  nextReview:
    "Clasifica como empresariales o privados los movimientos que tus reglas no reconocieron ({{count}}).",
  nextMatch: "Concilia los movimientos abiertos con sus facturas ({{count}}).",
  nextDone:
    "Todos los movimientos importados están conciliados. Los nuevos llegan con la próxima importación.",
  reviewAction: "Revisar ahora ({{count}})",
  matchAction: "Conciliar movimientos ({{count}})",
  balances: {
    title: "Control del saldo bancario",
    titleShort: "Control de saldo",
    description:
      "Compara, día a día, el saldo que informa tu banco con el de tu contabilidad. De los pagos privados solo se suma el total diario.",
    from: "Desde",
    to: "Hasta",
    feeds: "Cuentas bancarias",
    rangeInvalid:
      "Elige una fecha de inicio anterior a la de fin. El periodo no puede superar los 400 días.",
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
      "Días con diferencias: {{count}}. Revisa si faltan asientos contables o si hay errores en esas fechas.",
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
      "Variación del saldo bancario = contabilizado + privado + sin contabilizar. «Sin contabilizar» incluye los movimientos sin asiento y los pagos que esperan tu revisión.",
    noFeeds: "No hay conexión bancaria",
    noFeedsHint:
      "Conecta un banco en «Cuentas bancarias». El control empieza con la primera sincronización.",
    openCheck: "Comprobar saldos",
  },
  wallet: {
    title: "Leer monedero cripto",
    description:
      "Lleva tus transacciones cripto de Revolut a la bandeja de revisión. No se contabiliza nada.",
    from: "Desde",
    action: "Leer monedero",
    read: "Transacciones leídas",
    new: "Nuevas",
    known: "Ya en revisión o decididas",
    unpriced: "Sin valor en EUR",
    notConfigured:
      "Esta conexión bancaria no tiene un monedero cripto configurado.",
    checkInput: "Elige una fecha de inicio que no sea futura.",
    refused:
      "Revolut rechazó la clave del monedero. Comprueba que esté activa y pueda leer transacciones.",
    unavailable:
      "Revolut no devolvió la lista completa. No se guardó nada. Inténtalo de nuevo en unos minutos.",
  },
};
