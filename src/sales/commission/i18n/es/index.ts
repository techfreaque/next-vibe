import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    sales: "Ventas",
    commission: "Comisiones",
  },
  enums: {
    basis: {
      invoiced: "Al facturar",
      paid: "Al cobrar",
    },
    source: {
      opportunity: "Responsable de la oportunidad en el CRM",
      salesOrder: "Creador del pedido de venta",
      none: "Sin comercial",
    },
    action: {
      save: "Guardar plan",
      remove: "Eliminar plan",
    },
  },
  report: {
    title: "Comisiones de venta",
    titleShort: "Comisiones",
    description:
      "Consulta lo que ganó cada comercial en el periodo: resta las rectificaciones por devoluciones de las ventas netas facturadas y multiplica el resultado por su porcentaje de comisión.",
    submit: "Calcular comisiones",
    success: "Comisiones calculadas",
    howItWorks:
      "El comercial es el responsable de la oportunidad en el CRM o, si no la hay, quien creó el pedido de venta. Las facturas rectificativas reducen la comisión del comercial original en el mes en que se emiten. Importes sin IVA.",
    ownOnly: "Solo ves tu propia comisión.",
    unattributedNote:
      "{{count}} facturas no tienen comercial. Créalas desde una oportunidad del CRM o un pedido de venta para asignar uno.",
    withoutPlanNote:
      "{{count}} comerciales no tienen plan de comisiones ni porcentaje por defecto de la empresa. Su comisión aparece como 0.",
    noSales: "No hay facturas ni rectificativas en este periodo.",
    unattributed: "Sin comercial",
    noPlan: "Sin plan",
    creditNote: "factura rectificativa",
  },
  plan: {
    title: "Plan de comisiones",
    titleShort: "Plan",
    description:
      "Fija el porcentaje de comisión de un comercial, o el de la empresa por defecto para quien no tenga plan propio.",
    submit: "Guardar",
    success: "Planes de comisiones actualizados",
    companyDefault: "Por defecto de la empresa",
    noPlans: "Aún no hay planes de comisiones.",
    everyone: "Todos los que no tienen porcentaje propio",
  },
  fields: {
    currency: "Moneda",
    invoiceCount: "Número de facturas",
    creditNoteCount: "Número de abonos",
    plan: "Plan de comisiones",
    companyId: "Empresa",
    from: "Desde",
    fromHelp: "Vacío: primer día de este mes.",
    to: "Hasta",
    reportCompanyName: "Empresa",
    ownOnly: "Solo mi comisión",
    salespeople: "Comisión por comercial",
    totals: "Total",
    unattributedCount: "Facturas sin comercial",
    withoutPlanCount: "Comerciales sin plan",
    documents: "Facturas y rectificativas",
    salesperson: "Comercial",
    salespersonUserId: "Comercial (ID de usuario)",
    salespersonHelp:
      "Elige a un miembro de esta empresa. Si dejas el campo en blanco, fijas el porcentaje de la empresa para quienes no tienen un plan propio.",
    action: "Acción",
    ratePercent: "Porcentaje",
    ratePercentHelp: "Porcentaje de las ventas netas (sin IVA), de 0 a 100.",
    basis: "Se devenga",
    basisHelp:
      "Al facturar: cuenta en el mes de la fecha de la factura. Al cobrar: cuenta en el mes en que la factura queda pagada por completo.",
    plans: "Planes de comisiones",
    updatedAt: "Último cambio",
    invoicedNet: "Facturado (neto)",
    creditedNet: "Rectificativas (neto)",
    commissionBase: "Base de comisión",
    commission: "Comisión",
    invoiceNumber: "Número",
    invoiceDate: "Fecha",
    paidDate: "Cobrada",
    source: "Asignado por",
    net: "Neto",
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Faltan valores o alguno no es válido.",
    },
    network: {
      title: "Problema de conexión",
      description: "La solicitud no llegó al servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para ver las comisiones.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "Tu rol en esta empresa no lo permite.",
    },
    notFound: {
      title: "No encontrado",
      description: "La empresa no existe aquí.",
    },
    server: {
      title: "Error del servidor",
      description: "El cálculo falló. Inténtalo más tarde.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Algo salió mal. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Primero guarda o descarta tus cambios.",
    },
    conflict: {
      title: "Conflicto",
      description:
        "Otra persona lo cambió al mismo tiempo. Recarga e inténtalo de nuevo.",
    },
    invalidRange: "La fecha de fin es anterior a la de inicio.",
    rateRequired: "Indica un porcentaje para guardar el plan.",
    notMember: "Esta persona no es miembro activo de la empresa.",
  },
};
