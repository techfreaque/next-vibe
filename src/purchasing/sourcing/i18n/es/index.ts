import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    requisitionStatus: {
      submitted: "Pendiente de aprobación",
      approved: "Aprobada",
      rejected: "Rechazada",
      sourcing: "Pidiendo presupuestos",
      ordered: "Pedida",
      cancelled: "Cancelada",
    },
    requisitionDecision: {
      approve: "Aprobar",
      reject: "Rechazar",
      cancel: "Retirar la solicitud",
    },
    convertTarget: {
      order: "Pedido de compra",
      rfq: "Solicitud de presupuesto",
    },
    rfqStatus: {
      open: "Abierta",
      awarded: "Adjudicada",
      cancelled: "Cancelada",
    },
    rfqVendorStatus: {
      invited: "Invitado",
      quoted: "Presupuesto recibido",
      declined: "Ha declinado",
    },
    vendorRating: {
      good: "Bueno",
      watch: "En observación",
      atRisk: "En riesgo",
      noData: "Datos insuficientes",
    },
  },
};
