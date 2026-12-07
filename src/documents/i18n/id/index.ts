import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Dokumen",
  enums: {
    recordType: {
      invoice: "Faktur",
      estimate: "Penawaran",
      bill: "Tagihan pemasok",
      salesOrder: "Pesanan penjualan",
      purchaseOrder: "Pesanan pembelian",
      journalEntry: "Entri jurnal",
      product: "Produk",
      contact: "Kontak",
      bankStatementLine: "Baris rekening koran",
    },
  },
};
