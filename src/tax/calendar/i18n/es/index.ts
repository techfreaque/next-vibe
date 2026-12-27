import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Calendario de Obligaciones Fiscales",
  titleShort: "Calendario Fiscal",
  description:
    "Plazos fiscales legales según el perfil del país, cruce con declaraciones registradas y acceso directo a borradores.",
  companyId: {
    label: "Empresa",
    description: "Empresa para la que se genera el calendario fiscal",
    placeholder: "Seleccionar empresa",
  },
  asOfDate: {
    label: "Fecha de referencia",
    description: "Fecha base para calcular el estado de vencimientos (UTC)",
    placeholder: "AAAA-MM-DD",
  },
  horizonDays: {
    label: "Horizonte (días)",
    description: "Días futuros para proyectar obligaciones fiscales (30–400)",
    placeholder: "120",
  },
  tags: {
    tax: "Impuestos",
    calendar: "Calendario Fiscal",
    compliance: "Cumplimiento",
  },
  response: {
    company: "Empresa",
    country: "Perfil de país",
    genericProfile: "Perfil fiscal general (plazos estimados)",
    taxRegime: "Régimen fiscal",
    asOfDate: "Fecha de referencia",
    horizonDays: "Horizonte (días)",
    windowFrom: "Inicio de ventana",
    windowTo: "Fin de ventana",
    disclaimer: "Aviso legal",
    total: "Total obligaciones",
    overdueCount: "Vencidas",
    dueSoonCount: "Próximo vencimiento",
    upcomingCount: "Futuras",
    preparedCount: "Preparadas",
    filedCount: "Presentadas",
    id: "ID de obligación",
    kind: "Obligación",
    periodLabel: "Período",
    periodFrom: "Inicio del período",
    periodTo: "Fin del período",
    statutoryDate: "Fecha legal",
    dueDate: "Fecha límite",
    shiftedFromWeekend: "Desplazamiento fin de semana",
    daysUntilDue: "Días restantes",
    status: "Estado",
    filingId: "ID de declaración",
    submittedAt: "Presentado el",
    receiptReference: "Referencia de recibo",
    toolAlias: "Herramienta",
    formCode: "Modelo",
    ruleNote: "Regla legal",
  },
  disclaimer:
    "Calendario de planificación basado en reglas legales estándar. Confirme prórrogas, opciones trimestrales y festivos con su asesor fiscal.",
  kinds: {
    VAT_RETURN: "Declaración de IVA",
    VAT_CONTROL_STATEMENT: "Declaración de Control de IVA",
    EC_SALES_LIST: "Declaración Recapitulativa UE",
    ANNUAL_INCOME_TAX: "Declaración Anual de Renta / Sociedades",
    FINANCIAL_STATEMENTS: "Cuentas Anuales",
    QUARTERLY_TAX_ADVANCE: "Pago Fraccionado Trimestral",
  },
  statuses: {
    OVERDUE: "Vencida",
    DUE_SOON: "Vence pronto",
    PREPARED: "Preparada",
    UPCOMING: "Próxima",
    FILED: "Presentada",
  },
  widget: {
    back: "Volver",
    selectCompany: "Seleccione una empresa para ver su calendario fiscal.",
    selectCompanyHint:
      "Los plazos se adaptan al perfil de país y régimen fiscal activo.",
    windowRange: "Ventana: {{from}} – {{to}}",
    disclaimerTitle: "Aviso de planificación",
    filterAll: "Todas ({{count}})",
    filterAction: "Requieren acción ({{count}})",
    filterFiled: "Presentadas ({{count}})",
    colObligation: "Obligación",
    colPeriod: "Período",
    colDueDate: "Vencimiento",
    colStatus: "Estado",
    colAction: "Acción",
    weekendShifted:
      "La fecha del {{statutory}} se ha aplazado porque cae en fin de semana.",
    daysOverdue: "Venció hace {{days}}",
    dueToday: "Vence hoy",
    filedOn: "Presentado {{date}}",
    emptyFiltered: "No hay obligaciones fiscales para el filtro seleccionado.",
    openDraft: "Abrir borrador",
    openFilings: "Ver declaraciones",
    downloadCsv: "Descargar CSV",
    copyCsv: "Copiar CSV",
    copiedCsv: "Copiado",
    copyFailed: "Error al copiar",
    horizonPreset: "{{days}} días",
  },
  errors: {
    unauthorized: {
      title: "No autorizado",
      description: "Inicie sesión para consultar el calendario fiscal.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "No tiene permiso para ver el calendario fiscal de esta empresa.",
    },
    validation: {
      title: "Parámetros inválidos",
      description:
        "Indique una empresa, fecha y horizonte válidos entre 30 y 400 días.",
    },
    notFound: {
      title: "Empresa no encontrada",
      description: "No se encontró la empresa solicitada.",
    },
    conflict: {
      title: "Conflicto",
      description: "No se pudo completar la solicitud del calendario fiscal.",
    },
    server: {
      title: "Error del servidor",
      description: "Error al calcular el calendario de obligaciones fiscales.",
    },
    network: {
      title: "Error de red",
      description: "No se pudo conectar con el servidor.",
    },
    unknown: {
      title: "Error inesperado",
      description:
        "Ocurrió un error inesperado al generar el calendario fiscal.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Hay cambios sin guardar en el formulario.",
    },
  },
  success: {
    title: "Calendario fiscal cargado",
    description: "Obligaciones fiscales calculadas correctamente.",
  },
};
