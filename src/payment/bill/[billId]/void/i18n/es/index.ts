import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Anular factura de proveedor",
  titleShort: "Anular factura",
  description:
    "Retira una factura que nunca se aprobó, por ejemplo una registrada dos veces o para el pedido equivocado. Queda archivada como anulada y ya no cuenta como facturada.",
  billId: "Referencia de la factura",
  reason: "Motivo",
  reasonPlaceholder: "Por ejemplo, registrada dos veces",
  status: "Estado",
  voidedAt: "Anulada el",
  cancel: "Cancelar",
  confirmTitle: "¿Anular esta factura?",
  confirm: "Anular factura",
  viewBill: "Volver a la factura",
  notVoidable:
    "Solo se pueden anular borradores y facturas recibidas. Las aprobadas se corrigen con un abono del proveedor.",
  hasPayments:
    "Esta factura ya tiene dinero asignado. Deshaz primero esa asignación.",
  success: {
    title: "Factura anulada",
    description: "Las cantidades del pedido se pueden volver a facturar.",
  },
  errors: {
    unauthorized: {
      title: "Sin sesión",
      description: "Inicia sesión para anular facturas",
    },
    validation: {
      title: "Revisa los datos",
      description: "Indica un motivo de hasta 500 caracteres",
    },
    server: {
      title: "Error del servidor",
      description: "La factura no se anuló. No se cambió nada.",
    },
    unknown: {
      title: "Error desconocido",
      description: "Algo salió mal. No se cambió nada.",
    },
    network: {
      title: "Error de red",
      description: "No se pudo contactar con el servidor",
    },
    forbidden: {
      title: "Sin acceso",
      description: "Necesitas el rol de contable para anular facturas",
    },
    notFound: {
      title: "No encontrada",
      description: "Factura no encontrada",
    },
    conflict: {
      title: "No se puede anular",
      description: "La factura está aprobada, pagada o ya anulada",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Hay cambios sin guardar",
    },
  },
  tags: {
    payment: "pago",
    bill: "factura",
  },
  enums: {
    billStatus: {
      DRAFT: "Borrador",
      RECEIVED: "Recibida",
      APPROVED: "Aprobada",
      PAID: "Pagada",
      DISPUTED: "En disputa",
      VOIDED: "Anulada",
    },
  },
};
