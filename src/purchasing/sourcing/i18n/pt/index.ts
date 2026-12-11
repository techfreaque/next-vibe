import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    requisitionStatus: {
      submitted: "Aguardando aprovação",
      approved: "Aprovada",
      rejected: "Recusada",
      sourcing: "Cotações pedidas",
      ordered: "Pedida",
      cancelled: "Cancelada",
    },
    requisitionDecision: {
      approve: "Aprovar",
      reject: "Recusar",
      cancel: "Retirar a solicitação",
    },
    convertTarget: {
      order: "Pedido de compra",
      rfq: "Pedido de cotação",
    },
    rfqStatus: {
      open: "Aberta",
      awarded: "Adjudicada",
      cancelled: "Cancelada",
    },
    rfqVendorStatus: {
      invited: "Convidado",
      quoted: "Cotação recebida",
      declined: "Recusou",
    },
    vendorRating: {
      good: "Bom",
      watch: "Em observação",
      atRisk: "Em risco",
      noData: "Dados insuficientes",
    },
  },
};
