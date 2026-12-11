import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    requisitionStatus: {
      submitted: "Menunggu persetujuan",
      approved: "Disetujui",
      rejected: "Ditolak",
      sourcing: "Meminta penawaran",
      ordered: "Sudah dipesan",
      cancelled: "Dibatalkan",
    },
    requisitionDecision: {
      approve: "Setujui",
      reject: "Tolak",
      cancel: "Tarik permintaan",
    },
    convertTarget: {
      order: "Pesanan pembelian",
      rfq: "Permintaan penawaran",
    },
    rfqStatus: {
      open: "Terbuka",
      awarded: "Dimenangkan",
      cancelled: "Dibatalkan",
    },
    rfqVendorStatus: {
      invited: "Diundang",
      quoted: "Penawaran masuk",
      declined: "Menolak",
    },
    vendorRating: {
      good: "Baik",
      watch: "Pantau",
      atRisk: "Berisiko",
      noData: "Data belum cukup",
    },
  },
};
