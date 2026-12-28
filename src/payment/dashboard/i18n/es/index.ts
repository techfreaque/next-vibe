import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pago",
    dashboard: "dashboard",
  },
  title: "Documentos comerciales",
  get: {
    title: "Pago Dashboard",
    titleShort: "Dashboard",
    description: "Reseña de facturas, facturas y actividad de pago",
    companyId: {
      label: "Empresa",
      description: "La empresa para mostrar datos de panel de control",
    },
    period: "Periodo",
    noCompany:
      "Todavía no pertenece a ninguna empresa. Cree una o pida una invitación.",
    actions: {
      newQuote: "Nuevo presupuesto",
      newInvoice: "Nueva factura",
    },
    links: {
      invoices: "Todas las facturas",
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
        description: "Hay cambios sin salvar",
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
