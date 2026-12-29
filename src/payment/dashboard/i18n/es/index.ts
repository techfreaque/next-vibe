import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pago",
    dashboard: "resumen",
  },
  title: "Documentos comerciales",
  get: {
    title: "Resumen de pagos",
    titleShort: "Resumen",
    description:
      "Consulta las facturas emitidas, las facturas de proveedores y los pagos",
    companyId: {
      label: "Empresa",
      description: "Empresa que quieres consultar",
    },
    period: "Periodo",
    noCompany:
      "Todavía no perteneces a ninguna empresa. Crea una o pide que te inviten.",
    actions: {
      newQuote: "Nuevo presupuesto",
      newInvoice: "Nueva factura",
    },
    links: {
      invoices: "Facturas emitidas",
      quotes: "Presupuestos",
      bills: "Facturas de proveedores",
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
        description: "Empresa no encontrada",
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
      description: "Resumen de pagos cargado",
    },
  },
};
