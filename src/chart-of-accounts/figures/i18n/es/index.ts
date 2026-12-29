import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Contabilidad",
  },
  get: {
    title: "Cifras de contabilidad",
    titleShort: "Cifras",
    description:
      "Saldo de caja y bancos, resultado y estado de los libros, como cifras para paneles.",
    fields: {
      companyId: {
        label: "Empresa",
        description: "Empresa de la que cargar el panel contable",
      },
      range: "Periodo",
      figures: "Solo estas cifras",
    },
    figures: {
      cashBalance: {
        label: "Caja y bancos",
        description:
          "Saldo contabilizado hoy en todas las cuentas de caja y banco",
        lastPosted:
          "Último movimiento de caja/banco contabilizado: {{timestamp}}",
      },
      profit: {
        label: "Resultado",
        description:
          "Ingresos menos gastos de los asientos contabilizados hasta hoy",
      },
      income: {
        label: "Ingresos",
        description: "Ingresos contabilizados hasta hoy",
      },
      costs: {
        label: "Gastos",
        description: "Gastos contabilizados hasta hoy",
      },
      resultByMonth: {
        label: "Ingresos y gastos por mes",
        description: "Ingresos, gastos y resultado contabilizados por mes",
      },
      books: {
        label: "Estado de los libros",
        description: "El período abierto hoy y los asientos sin contabilizar",
        currentPeriod: "Período actual",
        noPeriod: "No hay período abierto",
        noPeriodHint:
          "Abra un periodo contable antes de contabilizar asientos.",
        reviewPeriods: "Revisar y cerrar",
        drafts: "Asientos en borrador",
      },
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Acceso requerido",
      },
      validation: {
        title: "Error de validación",
        description: "Comprueba tus entradas",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No hay acceso a esta empresa",
      },
      server: {
        title: "Error del servidor",
        description: "No se puede cargar el panel de mando",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      conflict: {
        title: "Conflicto",
        description: "Conflicto de datos",
      },
      network: {
        title: "Error de red",
        description: "No podía llegar al servidor",
      },
      notFound: {
        title: "No encontrado",
        description: "Compañía no encontrada",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Operación completada",
      description: "Datos de panel cargados",
    },
  },
};
