import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Documentos",
  enums: {
    recordType: {
      invoice: "Fatura",
      estimate: "Orçamento",
      bill: "Fatura de fornecedor",
      salesOrder: "Pedido de venda",
      purchaseOrder: "Pedido de compra",
      journalEntry: "Lançamento contábil",
      product: "Produto",
      contact: "Contato",
      bankStatementLine: "Linha do extrato bancário",
    },
  },
};
