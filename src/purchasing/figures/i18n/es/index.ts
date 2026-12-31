import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "Compras",
  },
  get: {
    title: "Cifras de compras",
    titleShort: "Cifras",
    description:
      "Pagos a proveedores, pedidos abiertos y entregas, como cifras para los paneles.",
    fields: {
      companyId: {
        label: "Empresa",
        description: "La empresa para mostrar datos de panel de control",
      },
      range: "Periodo",
      figures: "Solo estas cifras",
    },
    figures: {
      paidToSuppliers: {
        label: "Pagado a proveedores",
        description: "Pagos bancarios asignados a un proveedor",
      },
      paymentsWithoutBill: {
        label: "Pagos sin factura",
        description: "Pagos bancarios a proveedores sin factura adjunta",
      },
      topSuppliers: {
        label: "Principales proveedores",
      },
      draftOrders: {
        label: "Pedidos de compra en borrador",
      },
      confirmedOrders: {
        label: "Pedidos de compra confirmados",
      },
      ordersToReceive: {
        label: "Pendientes de entrega",
        description:
          "Pedidos enviados o confirmados cuya mercancía no ha llegado completa",
      },
      lateDeliveries: {
        label: "Entregas de proveedores con retraso",
      },
      activeSuppliers: {
        label: "Proveedores activos",
      },
      openOrderValue: {
        label: "Pendiente, con impuestos",
        description:
          "Lo que falta por recibir de los pedidos enviados y confirmados",
      },
      upcomingDeliveries: {
        label: "Próximas entregas",
      },
      supplierPerformanceRanking: "Clasificación de proveedores",
      supplierPerformanceByMonth: "Rendimiento de proveedores por mes",
      supplierReliability: {
        label: "Fiabilidad de los proveedores",
        description:
          "Entregas a tiempo y completas de los últimos 12 meses, los peores primero",
      },
    },
    payments: {
      one: "1 pago",
      many: "{{count}} pagos",
    },
    dueSoon: {
      one: "1 vence en los próximos 7 días",
      many: "{{count}} vencen en los próximos 7 días",
    },
    columns: {
      supplier: "Proveedor",
      bills: "Facturas",
      withoutBill: "Sin factura",
      paid: "Pagado",
      billed: "Facturado",
      order: "Pedido",
      expected: "Prevista",
      total: "Pendiente, con impuestos",
    },
    late: "Con retraso",
    links: {
      orders: "Todos los pedidos de compra",
      suppliers: "Proveedores",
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
        description: "Debe ser miembro de esta empresa",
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
