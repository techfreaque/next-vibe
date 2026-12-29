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
      "Consulta el saldo pagado por anticipado a los proveedores y las ventas de productos digitales de esta empresa.",
    empty: "No hay saldos de proveedores ni productos digitales",
    success: "Stock digital cargado",
    back: "Volver",
    pickCompany: "Elige una empresa para ver su stock digital.",
    walletsSection: "Saldo en proveedores",
    walletsHint:
      "Los saldos salen de las lecturas horarias de cada proveedor. Punto de pedido = umbral de alerta por saldo bajo.",
    movementsSection: "Movimientos por mes",
    movementsHint:
      "Los meses medidos suman las lecturas horarias y cierran en el saldo contado. Los meses estimados toman sus recargas de las facturas y los apuntes bancarios. La primera lectura hace de inventario: el consumo que nuestro registro no captó se reparte entre esos meses según sus recargas.",
    allProviders: "Todos los proveedores",
    productsSection: "Productos digitales",
    productsHint:
      "Las ventas se calculan a partir de las facturas pagadas en el año seleccionado.",
    productsEmpty: "No hay productos digitales en el catálogo de esta empresa.",
    tieHint:
      "Si registras la recarga como gasto cuando la pagas, el saldo restante se muestra solo a título informativo.",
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
    unbookedPrepaid: "Diferencia con los libros",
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
      description: "Revisa la empresa y el año.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para ver las existencias digital.",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "No tienes acceso al stock de esta empresa.",
    },
    notFound: {
      title: "No encontrada",
      description: "La empresa no existe o está inactiva.",
    },
    conflict: {
      title: "Conflicto",
      description: "Los datos han cambiado. Vuelve a cargarlos.",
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
      description: "Guarda o descarta primero los cambios.",
    },
  },
};
