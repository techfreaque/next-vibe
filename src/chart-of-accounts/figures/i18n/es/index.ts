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
      receivablesByAge: {
        label: "Facturas abiertas por antigüedad",
        description: "Lo que deben los clientes, por días de retraso",
        age: "Retraso",
        amount: "Importe",
      },
      payablesByAge: {
        label: "Facturas de proveedores por antigüedad",
        description: "Facturas aprobadas sin pagar, por días de retraso",
      },
      cashIn30Days: {
        label: "Efectivo en 30 días",
        description: "Caja y banco hoy más los cobros y pagos previstos",
      },
      cashForecast: {
        label: "Efectivo previsto",
        description: "Caja y banco hoy y en 30, 60 y 90 días",
        date: "Fecha",
        cash: "Efectivo",
      },
      planAndActual: {
        label: "Plan y real",
        description: "Ingresos, costes y beneficio del presupuesto activo",
        plan: "Plan",
        actual: "Real",
        difference: "Diferencia",
      },
      cashFlow: {
        label: "Flujo de caja",
        description:
          "Dinero que entra y sale por actividad, inversión y financiación",
        operating: "Actividad diaria",
        investing: "Inversiones",
        financing: "Financiación",
        other: "Sin asignar",
        change: "Variación de la caja",
      },
      auditFindings: {
        label: "Avisos de control",
        description: "Asientos y pagos marcados que nadie ha revisado",
      },
      expensesToApprove: {
        label: "Gastos por aprobar",
        description: "Informes de gastos que esperan tu decisión",
        link: "Informes de gastos",
      },
      expensesToReimburse: {
        label: "Gastos por reembolsar",
        description:
          "Informes contabilizados que aún no se han pagado al empleado",
      },
      debtLeft: {
        label: "Deuda pendiente",
        description:
          "Lo que queda por devolver de préstamos y arrendamientos, sin intereses",
      },
      nextInstalments: {
        label: "Próximas cuotas",
        description: "La próxima cuota de cada préstamo y arrendamiento",
        loan: "Préstamo",
        due: "Vence",
      },
      quickRatio: {
        label: "Liquidez inmediata",
        description:
          "Efectivo y cobros pendientes frente a las deudas a corto plazo. Por debajo de 1 va justa",
      },
      grossMargin: {
        label: "Margen bruto",
        description: "Parte de las ventas tras el coste de la mercancía",
      },
      netMargin: {
        label: "Margen neto",
        description: "Parte de las ventas que queda como beneficio",
      },
      equityRatio: {
        label: "Ratio de patrimonio",
        description: "Parte de los activos que es propia",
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
