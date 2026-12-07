import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Documentos",
  enums: {
    recordType: {
      invoice: "Factura",
      estimate: "Presupuesto",
      bill: "Factura de proveedor",
      salesOrder: "Pedido de venta",
      purchaseOrder: "Pedido de compra",
      journalEntry: "Asiento contable",
      product: "Producto",
      contact: "Contacto",
      bankStatementLine: "Movimiento del extracto bancario",
    },
  },
};
