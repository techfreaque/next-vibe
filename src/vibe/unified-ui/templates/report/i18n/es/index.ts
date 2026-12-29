import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  dates: "Del {{from}} al {{through}}",
  asOf: "Al {{day}}",
  fiscalPeriod: "Período contable {{period}}",
  comparison: "Comparación con {{dates}}",
  comparisonUnavailable: "Sin datos para comparar",
  readAt: "Consulta del {{time}} UTC",
  watermarkUnavailable: "Sin fecha de corte para los asientos y la revisión",
  account: "Cuenta",
  debitCredit: "Debe {{debit}} · Haber {{credit}}",
  ledgerTitle: "Asientos de esta partida",
  sortAmount: "Mayor importe primero",
  sortDate: "Más antiguas primero",
  included: "Qué se incluye en el total",
  openEntry: "Abrir registro",
  operatingPopulation:
    "Se incluyen las operaciones habituales. Quedan fuera los ajustes de cierre y su anulación.",
  postedPopulation: "Operaciones registradas, incluidas las anuladas.",
  originalCurrency:
    "Solo se incluyen importes registrados originalmente en {{currency}}.",
  loadingEvidence: "Consultando el mayor de la cuenta…",
  reconciled: "Los asientos cuadran con el importe del informe",
  noEntries: "No hay asientos en este rango",
  originalAmount: "Importe en moneda original: {{amount}}",
  bookedRate: "Tipo de cambio contabilizado {{rate}}",
  mismatch:
    "El total del mayor difiere del informe. Actualiza el informe y vuelve a intentarlo.",
  evidenceUnavailable:
    "Faltan asientos del mayor para justificar este importe.",
  retryEvidence: "Volver a consultar el mayor",
  profitLossQuestion: "¿Obtuvo beneficios {{company}}?",
  balanceSheetQuestion: "¿Qué bienes y obligaciones tiene {{company}}?",
  trialBalanceQuestion: "¿Coinciden el debe y el haber de {{company}}?",
  profit: "Los ingresos superaron los gastos.",
  loss: "Los gastos superaron los ingresos.",
  breakEven: "Los ingresos y los gastos fueron iguales.",
  revenueExplanation:
    "Ventas y otros ingresos, descontando devoluciones y reversiones.",
  expenseExplanation:
    "Gastos contabilizados, descontando devoluciones y reversiones.",
  balanceMatches:
    "El activo coincide con la suma del pasivo y el patrimonio neto.",
  balanceMismatch:
    "El activo difiere de la suma del pasivo y el patrimonio neto. Revisa los asientos.",
  trialMatches: "El total del debe coincide con el del haber.",
  trialMismatch:
    "Los totales del debe y del haber difieren. Revisa los asientos.",
  tabProfitLoss: "Pérdidas y ganancias",
  tabBalanceSheet: "Balance general",
  tabTrialBalance: "Balance de sumas y saldos",
  statementSwitcherLabel: "Estados contables",
  postingSourcesTitle: "Origen de los asientos",
  sourceAutoPayments: "Automáticos desde pagos: {{count}}",
  sourceSupplierBills: "Facturas de proveedores: {{count}}",
  sourceManual: "Asientos manuales: {{count}}",
  sourceNeedsReview: "Pendientes de revisión: {{count}}",
  sourceNonePosted: "0 contabilizados aún",
  emptyNextStepsTitle: "Aún no hay asientos en este periodo",
  emptyNextStepsDetail:
    "Los asientos aparecen aquí automáticamente desde pagos, facturas de proveedores, extractos bancarios y asientos manuales.",
  actionRecordBill: "Registrar factura de proveedor",
  actionImportBank: "Importar extracto bancario",
  actionSwitchYtd: "Cambiar a año en curso",
  noPostingsAnswer:
    "No se contabilizaron ingresos ni gastos para {{company}} en este periodo.",
  noRevenueEntries: "No hay asientos de ingresos en este periodo.",
  noExpenseEntries: "No hay asientos de gastos en este periodo.",
  zeroEntriesHint: "0 asientos",
  accountCountHint: {
    one: "{{count}} cuenta",
    few: "{{count}} cuentas",
    many: "{{count}} cuentas",
    other: "{{count}} cuentas",
  },
  openJournal: "Abrir diario",
  reviewFlag: "Revisar",
  priorPeriodHeader: "Anterior ({{dates}})",
  samePeriodLastYear: "Mismo período del año pasado: {{amount}}",
  samePeriodLastMonth: "Mismo período del mes pasado: {{amount}}",
  sameDateLastYear: "Misma fecha del año pasado: {{amount}}",
};
