import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "POS",
  },
  get: {
    title: "Cifras de caja",
    titleShort: "Cifras",
    description:
      "Ventas, reembolsos y cajas abiertas, como cifras para los paneles.",
    fields: {
      companyId: {
        label: "Empresa",
        description: "La empresa para mostrar datos de panel de control",
      },
      range: "Periodo",
      figures: "Solo estas cifras",
    },
    figures: {
      grossSales: {
        label: "Ventas en caja antes de devoluciones",
      },
      netSales: {
        label: "Ventas en caja tras devoluciones",
        description: "Ventas cerradas menos los reembolsos del mismo período",
      },
      refunds: {
        label: "Devoluciones en caja",
      },
      openTills: {
        label: "Cajas abiertas",
      },
      tills: {
        label: "Cajas",
      },
    },
    sales: {
      one: "1 venta",
      many: "{{count}} ventas",
    },
    refunds: {
      one: "1 reembolso",
      many: "{{count}} reembolsos",
    },
    tillsActive: "{{active}} activas de {{total}}",
    columns: {
      till: "Caja",
      location: "Ubicación",
      currency: "Moneda",
      expectedCash: "Efectivo que debe haber en caja",
      status: "Estado",
    },
    states: {
      selling: "Vendiendo",
      ready: "Lista",
      inactive: "Inactiva",
    },
    actions: {
      openRegister: "Vender",
      reviewShift: "Comprobar el efectivo",
      closeTill: "Contar el efectivo",
      openTill: "Abrir caja",
    },
    links: {
      sales: "Ventas y tickets",
      tills: "Gestionar cajas",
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
        description: "Tienes que ser miembro de esta empresa",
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
