import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Inventario",
  tags: {
    inventory: "inventario",
    digital: "stock digital",
  },
  get: {
    title: "Stock digital",
    titleShort: "Stock digital",
    description:
      "El saldo prepagado en cada proveedor de IA, tratado como existencias: saldo, valor, punto de pedido y las recargas y el consumo de cada mes. Además, los planes y paquetes que vende, con unidades vendidas.",
    success: "Stock digital cargado",
    back: "Volver",
    pickCompany: "Elija una empresa para ver su stock digital.",
    walletsSection: "Saldo en proveedores",
    walletsHint:
      "Los saldos salen de las lecturas horarias de cada proveedor. Punto de pedido = umbral de alerta por saldo bajo.",
    walletsEmpty:
      "Esta empresa no tiene cuentas de proveedor. Aparecen en cuanto vincule un proveedor en Finanzas.",
    movementsSection: "Movimientos por mes",
    movementsHint:
      "Los meses medidos suman las lecturas horarias y cierran en el saldo contado. Los meses estimados toman sus recargas de las facturas y los apuntes bancarios. La primera lectura hace de inventario: el consumo que nuestro registro no captó se reparte entre esos meses según sus recargas.",
    allProviders: "Todos los proveedores",
    productsSection: "Productos digitales",
    productsHint:
      "Los artículos digitales del catálogo. Los planes y paquetes de créditos llegan desde la tarifa. Las unidades vendidas cuentan líneas de facturas pagadas del año.",
    productsEmpty: "No hay productos digitales en el catálogo de esta empresa.",
    tieHint:
      "El saldo en proveedores vale {{value}}. La cuenta de gastos anticipados muestra {{ledger}}: {{gap}} de saldo sigue contabilizado como gasto.",
    tieOk:
      "La cuenta de gastos anticipados coincide con el saldo en proveedores.",
    autoTopUp: "Recarga automática",
    retired: "Retirado",
    noValue: "Créditos del plan, sin valor monetario",
    creditsUnit: "créditos",
  },
  fields: {
    companyId: "Empresa",
    year: "Año",
    currency: "Moneda",
    walletValue: "Saldo total",
    prepaidLedgerBalance: "Anticipos en contabilidad",
    unbookedPrepaid: "Aún sin contabilizar",
    lowCount: "Bajos o vacíos",
    wallets: "Cuentas",
    movements: "Movimientos",
    products: "Productos",
    provider: "Proveedor",
    balance: "Saldo",
    value: "Valor",
    reorderPoint: "Punto de pedido",
    status: "Estado",
    lastReading: "Última lectura",
    receipts: "Recargas",
    issues: "Consumo",
    month: "Mes",
    opening: "Apertura",
    adjustments: "Ajuste de inventario",
    closing: "Cierre",
    closingValue: "Valor al cierre",
    basis: "Origen",
    product: "Producto",
    sku: "SKU",
    interval: "Cobro",
    prices: "Precios",
    unitsSold: "Unidades vendidas",
    revenue: "Facturado",
    lastSold: "Última venta",
  },
  status: {
    ok: "Disponible",
    low: "Bajo",
    out: "Vacío",
    unknown: "Sin lectura",
  },
  basis: {
    measured: "Medido",
    estimated: "Estimado",
  },
  interval: {
    MONTHLY: "Mensual",
    YEARLY: "Anual",
    oneTime: "Pago único",
  },
  errors: {
    validation: {
      title: "Datos no válidos",
      description: "Revise la empresa y el año.",
    },
    unauthorized: {
      title: "Inicie sesión",
      description: "Inicie sesión para ver el stock digital.",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "No puede ver el stock de esta empresa.",
    },
    notFound: {
      title: "No encontrada",
      description: "La empresa no existe o está inactiva.",
    },
    conflict: {
      title: "Conflicto",
      description: "Los datos cambiaron, vuelva a cargar.",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudo calcular el stock digital.",
    },
    network: {
      title: "Error de red",
      description: "La solicitud no llegó al servidor.",
    },
    unknown: {
      title: "Error desconocido",
      description: "Algo inesperado falló.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarde o descarte los cambios primero.",
    },
  },
};
