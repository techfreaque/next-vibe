import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    prepaidMovements: "Movimientos del saldo prepagado por mes",
    prepaidDifference: "Saldo prepagado: diferencia con el libro mayor",
    prepaidLedger: "Saldo prepagado según el libro mayor",
    stockProductValues: "Valor del stock por producto",
    stockCurrencyTotals: "Valor del stock por moneda",
  },
  tags: {
    inventory: "Inventario",
  },
  get: {
    title: "Cifras de inventario",
    titleShort: "Cifras",
    description:
      "Productos en stock, escasos o agotados, traslados y almacenes, como cifras para los paneles.",
    fields: {
      companyId: {
        label: "Empresa",
        description: "La empresa para mostrar datos de panel de control",
      },
      range: "Periodo",
      figures: "Solo estas cifras",
    },
    figures: {
      productsInStock: {
        label: "Productos en stock",
      },
      productsOutOfStock: {
        label: "Productos agotados",
      },
      productsLowOnStock: {
        label: "Productos con poco stock",
      },
      transfersInTransit: {
        label: "Traslados en tránsito",
      },
      warehouses: {
        label: "Almacenes",
      },
      stockToWatch: {
        label: "Pocas existencias o agotado hoy",
      },
      stockValue: {
        label: "Valor de las existencias",
        description:
          "Coste de la mercancía en almacén, primero en entrar, primero en salir",
      },
      expiringValue: {
        label: "Valor que caduca pronto",
        description: "Coste de los lotes que caducan en 30 días",
      },
      expiredValue: {
        label: "Valor caducado",
        description: "Coste de los lotes con la fecha vencida",
      },
      stockByAge: {
        label: "Existencias por antigüedad",
        description: "Cuánto tiempo lleva la mercancía en almacén",
      },
      prepaidValue: {
        label: "Saldo prepagado con proveedores",
        description: "Lo que queda en las cuentas que pagas por adelantado",
      },
      prepaidLow: {
        label: "Saldos por recargar",
        description: "Cuentas prepagadas con poco saldo o vacías",
      },
      prepaidBalances: {
        label: "Saldo prepagado por proveedor",
        description: "El saldo mayor primero",
      },
    },
    columns: {
      reorder: "Reposición",
      supplier: "Proveedor",
      age: "Antigüedad",
      quantity: "Cantidad",
      value: "Valor",
      product: "Producto",
      warehouse: "Almacén",
      available: "Disponible",
    },
    reorder: {
      noRule: "Sin existencias mínimas definidas",
      covered: "Las entregas pendientes cubren el mínimo",
      needed: "Hay que reponer",
      inactive: "Producto inactivo",
    },
    unnamedProduct: "Producto sin nombre",
    actions: {
      newOrder: "Crear un pedido manual",
    },
    links: {
      valuation: "Valoración de existencias",
      stock: "Niveles de existencias",
      transfers: "Traslados",
      warehouses: "Almacenes",
      reorder: "Qué reponer",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Parámetros de solicitud no válidos",
      },
      network: {
        title: "Error de red",
        description: "Error de conexión de red",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Debes pertenecer a esta empresa",
      },
      notFound: {
        title: "No encontrado",
        description: "Compañía no encontrada",
      },
      server: {
        title: "Error del servidor",
        description: "Ocurrió un error interno del servidor",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin guardar",
      },
      conflict: {
        title: "Conflicto",
        description: "Se produjo un conflicto",
      },
    },
    success: {
      title: "Operación completada",
      description: "Datos de panel cargados",
    },
  },
};
