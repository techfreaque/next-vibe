import type { translations as enTranslations } from "../en";

/** Labels for a count: one, a few (Slavic plural) and many. */
const itemsOne = {
  overdueInvoices: "Factura de cliente vencida",
  billsToApprove: "Factura de proveedor por aprobar",
  billsToPay: "Factura aprobada por pagar",
  bankLinesToBook: "Movimiento bancario por contabilizar",
  documentsToReview: "Documento de proveedor por revisar",
  mailBillsToReview: "Factura del buzón por revisar",
  expenseReportsToApprove: "Informe de gastos por aprobar",
  draftJournalEntries: "Asiento en borrador",
  taxFilingsDue: "Declaración de impuestos por presentar",
  unresolvedErrors: "Error sin resolver",
  openSupportTickets: "Consulta de soporte sin respuesta",
  subscriptionsCanceledToday: "Suscripción cancelada hoy",
};

const items = {
  overdueInvoices: "Facturas de clientes vencidas",
  billsToApprove: "Facturas de proveedores por aprobar",
  billsToPay: "Facturas aprobadas por pagar",
  bankLinesToBook: "Movimientos bancarios por contabilizar",
  documentsToReview: "Documentos de proveedores por revisar",
  mailBillsToReview: "Facturas del buzón por revisar",
  expenseReportsToApprove: "Informes de gastos por aprobar",
  draftJournalEntries: "Asientos en borrador",
  taxFilingsDue: "Declaraciones de impuestos por presentar",
  unresolvedErrors: "Errores sin resolver",
  openSupportTickets: "Consultas de soporte sin respuesta",
  subscriptionsCanceledToday: "Suscripciones canceladas hoy",
};

export const translations: typeof enTranslations = {
  title: "Pendientes",
  titleShort: "Pendientes",
  description:
    "Lo que tienes pendiente en tu empresa: facturas vencidas, facturas de proveedores por aprobar, movimientos bancarios por contabilizar y declaraciones que vencen pronto.",
  tag: "pendientes",
  companyId: {
    label: "Empresa",
    description: "Empresa cuyos pendientes se muestran",
  },
  response: {
    items: "Pendientes",
  },
  items,
  itemsFew: items,
  itemsOne,
  widget: {
    empty: "Ahora mismo no hay nada pendiente.",
    nextDue: "Próximo vencimiento {{date}}",
    overdueSince: "Vencida desde el {{date}}",
    open: "Abrir",
    loading: "Revisando pendientes…",
    selectCompany: "Elija una empresa para ver sus pendientes.",
  },
  success: {
    title: "Pendientes cargados",
    description: "Todo lo que requiere atención",
  },
  errors: {
    unauthorized: { title: "Sin sesión", description: "Inicia sesión primero" },
    validation: {
      title: "Datos no válidos",
      description: "Comprueba la empresa",
    },
    forbidden: {
      title: "Sin acceso",
      description: "No es miembro de esta empresa",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudieron cargar los pendientes",
    },
    unknown: {
      title: "Error desconocido",
      description: "Algo salió mal",
    },
    conflict: { title: "Conflicto", description: "Conflicto de datos" },
    network: {
      title: "Error de red",
      description: "No se pudo conectar con el servidor",
    },
    notFound: { title: "No encontrado", description: "Empresa no encontrada" },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tiene cambios sin guardar",
    },
  },
};
