import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    requisitionStatus: {
      submitted: "In attesa di approvazione",
      approved: "Approvata",
      rejected: "Respinta",
      sourcing: "Preventivi richiesti",
      ordered: "Ordinata",
      cancelled: "Annullata",
    },
    requisitionDecision: {
      approve: "Approva",
      reject: "Respingi",
      cancel: "Ritira la richiesta",
    },
    convertTarget: {
      order: "Ordine d'acquisto",
      rfq: "Richiesta di offerta",
    },
    rfqStatus: {
      open: "Aperta",
      awarded: "Aggiudicata",
      cancelled: "Annullata",
    },
    rfqVendorStatus: {
      invited: "Invitato",
      quoted: "Offerta ricevuta",
      declined: "Ha rinunciato",
    },
    vendorRating: {
      good: "Buono",
      watch: "Da monitorare",
      atRisk: "A rischio",
      noData: "Dati insufficienti",
    },
  },
};
