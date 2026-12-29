import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Plazos fiscales",
  titleShort: "Plazos fiscales",
  description:
    "Consulta qué debes presentar, en qué plazo y dónde preparar cada declaración.",
  companyId: {
    label: "Empresa",
    description: "Empresa para la que se genera el calendario fiscal",
    placeholder: "Seleccionar empresa",
  },
  asOfDate: {
    label: "A fecha de",
    description: "Fecha base para calcular el estado de vencimientos (UTC)",
    placeholder: "AAAA-MM-DD",
  },
  horizonDays: {
    label: "Ver los próximos",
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
    "El calendario se basa en las reglas legales generales. Confirma los festivos, las prórrogas y las opciones de declaración trimestral con tu asesor fiscal.",
  kinds: {
    VAT_RETURN: "Declaración de IVA",
    VAT_CONTROL_STATEMENT: "Declaración de control de IVA",
    EC_SALES_LIST: "Declaración recapitulativa UE",
    ANNUAL_INCOME_TAX: "Declaración anual de la renta",
    FINANCIAL_STATEMENTS: "Cuentas anuales",
    QUARTERLY_TAX_ADVANCE: "Pago a cuenta trimestral",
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
    selectCompany: "Elige una empresa para ver su calendario fiscal.",
    selectCompanyHint:
      "Los plazos se adaptan al perfil de país y régimen fiscal activo.",
    windowRange: "{{from}} – {{to}}",
    disclaimerTitle: "Aviso de planificación",
    filterAll: "Todas ({{count}})",
    filterAction: "Por hacer ({{count}})",
    filterFiled: "Presentadas ({{count}})",
    colObligation: "Qué",
    colPeriod: "Para",
    colDueDate: "Vence",
    colStatus: "Estado",
    colAction: "Acción",
    weekendShifted:
      "La fecha del {{statutory}} se ha aplazado porque cae en fin de semana.",
    daysOverdue: "Venció hace {{days}}",
    dueToday: "Vence hoy",
    filedOn: "Presentado {{date}}",
    emptyFiltered: "No hay obligaciones fiscales para el filtro seleccionado.",
    openDraft: "Preparar",
    openFilings: "Abrir presentaciones",
    downloadCsv: "Descargar CSV",
    copyCsv: "Copiar CSV",
    copiedCsv: "Copiado",
    copyFailed: "Error al copiar",
    horizonPreset: "{{days}} días",
  },
  errors: {
    unauthorized: {
      title: "No autorizado",
      description: "Inicia sesión para consultar el calendario fiscal.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "No tienes permiso para ver el calendario fiscal de esta empresa.",
    },
    validation: {
      title: "Parámetros inválidos",
      description:
        "Indica una empresa y una fecha válidas y elige un plazo de entre 30 y 400 días.",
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
