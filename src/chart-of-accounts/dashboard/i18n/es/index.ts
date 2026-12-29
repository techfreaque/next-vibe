import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Contabilidad",
  },
  title: "Panel de contabilidad",
  get: {
    title: "Panel de contabilidad",
    titleShort: "Panel",
    description:
      "Consulta los saldos pendientes, la tesorería, el resultado y el período contable actual.",
    companyId: {
      label: "Empresa",
      description: "Empresa cuya contabilidad quieres consultar",
    },
    period: "Periodo",
    selectCompany: {
      title: "Selecciona una empresa para ver sus registros contables.",
      message:
        "Elige una empresa arriba para consultar saldos, período abierto y accesos directos.",
      action: "Gestionar empresas",
    },
    setup: {
      title: "Configura tu contabilidad",
      message:
        "Prepara las cuentas y los ajustes fiscales de tu empresa antes de registrar operaciones.",
      askAdmin:
        "Pide a un administrador de la empresa que configure la contabilidad.",
      action: "Empezar",
    },
    actions: {
      newExpense: "Anotar un gasto",
      newEntry: "Nuevo asiento",
      createPeriod: "Crear período",
    },
    groups: {
      daily: "Trabajo diario y revisión",
      reports: "Informes financieros",
      setup: "Configuración y exportación",
    },
    links: {
      bills: "Facturas de proveedores",
      invoices: "Facturas de venta",
      bank: "Conciliación bancaria",
      journalEntries: "Asientos contables",
      postingReview: "Revisión de asientos",
      periods: "Períodos",
      supplierEvidence: "Justificantes de proveedores",
      profitLoss: "Pérdidas y ganancias",
      trialBalance: "Balance de sumas y saldos",
      balanceSheet: "Balance de situación",
      receivablesAging: "Antigüedad de cobros",
      payablesAging: "Antigüedad de pagos",
      vatReturn: "Borrador de IVA",
      taxReport: "Informe fiscal",
      statutoryStatements: "Cuentas anuales (borrador)",
      journalExport: "Exportar diario",
      chartOfAccounts: "Plan contable",
      exchangeRates: "Tipos de cambio",
      companies: "Empresas",
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Acceso requerido",
      },
      validation: {
        title: "Error de validación",
        description: "Revisa los datos introducidos",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No hay acceso a esta empresa",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudo cargar el panel de contabilidad",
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
        description: "No se pudo conectar con el servidor",
      },
      notFound: {
        title: "No encontrado",
        description: "Empresa no encontrada",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Panel cargado",
      description: "Resumen contable recuperado",
    },
  },
};
