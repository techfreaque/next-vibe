import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    forecastDays: "Efectivo día a día",
    reserveStatus: "Estado de la reserva de efectivo",
  },
  enums: {
    state: {
      ok: "La reserva se mantiene",
      tight: "La reserva se rompe en el horizonte",
      short: "Hoy por debajo de la reserva",
    },
  },
  tags: {
    cash: "tesorería",
    reserve: "reserva de liquidez",
  },
  reserve: {
    title: "Reserva mínima de liquidez",
    titleShort: "Reserva de liquidez",
    description:
      "Cuánto dinero debe quedar en el banco y si los pagos previstos dejan suficiente. Se calcula con tus saldos bancarios, el gasto fijo medio y el plan de pagos.",
    success: "Reserva de liquidez calculada",
    show: "Calcular",
    editPolicy: "Cambiar la política",
    openPlan: "Abrir el plan de pagos",
    ok: "Puedes gastar {{free}} hasta el {{date}} sin tocar la reserva.",
    tight:
      "El {{date}} el saldo cae por debajo de la reserva. Saldo mínimo previsto: {{lowest}}. Aplaza o suspende pagos de facturas de proveedor en el plan de pagos.",
    short:
      "El banco tiene {{cash}} y la reserva exige {{required}}. Retén facturas o consigue liquidez.",
    defaultPolicyTitle: "Política estándar",
    defaultPolicy:
      "Un mes de gastos fijos, 10 % de margen sobre las facturas previstas y sin contar los cobros pendientes. Ajusta la política a tu negocio.",
    costBasis:
      "{{amount}} al mes (últimos {{months}} meses), reserva de {{reserveMonths}} meses",
    withBuffer: "{{amount}}, con margen {{buffered}}",
    counted: "{{amount}} por cobrar, se cuentan {{counted}}",
    excluded:
      "Las facturas en {{currencies}} quedan fuera de este cálculo. Solo cuenta la moneda de la empresa.",
    belowReserve: "bajo la reserva",
  },
  policy: {
    title: "Política de reserva de liquidez",
    titleShort: "Política",
    description:
      "Cuánto efectivo guarda la empresa como colchón. Cuenta el mayor valor entre el importe mínimo y los meses de gastos fijos.",
    success: "Política guardada",
    submit: "Guardar política",
    saved:
      "{{months}} meses de gastos fijos, como mínimo {{minimum}}, previsión a {{days}} días.",
    reserveSection: "Reserva",
    horizonSection: "Previsión",
  },
  fields: {
    companyId: "Empresa",
    currency: "Moneda",
    horizonEnd: "Previsión hasta",
    policy: "Política",
    state: "Estado",
    cash: "Banco y caja hoy",
    cashAccounts: "Cuentas de banco y caja",
    monthlyCosts: "Gastos fijos",
    costMonths: "Gastos fijos al mes",
    requiredReserve: "Reserva necesaria",
    plannedPayments: "Pagos de facturas previstos",
    plannedPaymentsBuffered: "Pagos previstos con margen",
    heldBills: "Facturas retenidas (no computan)",
    receivablesDue: "Facturas de clientes vencidas",
    receivablesCounted: "Cobros de clientes computados",
    projectedCash: "Liquidez al final",
    lowestBalance: "Saldo más bajo",
    lowestDate: "Mínimo el",
    headroom: "Margen disponible",
    freeCash: "Disponible para gastar",
    breachDate: "Por debajo de la reserva el",
    days: "Día a día",
    excludedCurrencies: "Otras monedas",
    date: "Fecha",
    outflow: "Salidas",
    inflow: "Entradas",
    balance: "Saldo",
    account: "Cuenta",
    reserveMonths: "Meses de gastos fijos",
    reserveMonthsHint:
      "Cuántos meses podría la empresa cubrir sus gastos fijos sin ingresos. Lo habitual es de 1 a 3.",
    minimumAmount: "Importe mínimo",
    minimumAmountHint:
      "Nunca por debajo de esta cifra, sean cuales sean los gastos fijos.",
    horizonDays: "Días de previsión",
    horizonDaysHint:
      "Hasta dónde se miran el plan de pagos y las facturas de clientes.",
    outflowBufferPercent: "Margen sobre facturas (%)",
    outflowBufferPercentHint:
      "Extra sobre los pagos previstos para gastos que aún no se han facturado.",
    receivablesPercent: "Cobros de clientes computados (%)",
    receivablesPercentHint:
      "Parte de las facturas de clientes vencidas con la que cuentas. 0 significa ninguna.",
    averageMonths: "Meses para la media",
    averageMonthsHint: "Meses completos que usa la media de gastos fijos.",
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Faltan campos o hay valores no válidos.",
    },
    network: {
      title: "Error de red",
      description: "No se pudo conectar con el servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para continuar.",
    },
    forbidden: {
      title: "Sin acceso",
      description:
        "Para cambiar la política necesitas permisos de contable, administrador o propietario en esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "Esta empresa no existe.",
    },
    server: {
      title: "Algo ha fallado",
      description: "No se pudo hacer el cálculo. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Ha ocurrido algo inesperado. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios que aún no se han guardado.",
    },
    conflict: {
      title: "Ahora no es posible",
      description: "Los datos han cambiado. Recarga e inténtalo de nuevo.",
    },
  },
};
