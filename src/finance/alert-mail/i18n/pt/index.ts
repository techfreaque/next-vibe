import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  metric: {
    balance: "Saldo",
    threshold: "Limite",
    elapsed: "Horas decorridas",
    runway: "Horas restantes estimadas",
    spend: "Gasto",
    cost: "Custo do provedor",
    charged: "Cobrado dos clientes",
    billed: "Créditos faturados",
    count: "Pagamentos não concluídos",
    rate: "Taxa",
    average: "Média diária recente",
    disputes: "Contestações",
    refunds: "Reembolsos",
    cancellations: "Assinaturas pagas encerradas",
    cap: "Teto de gastos",
    margin: "Margem líquida",
    ledger: "Custo contabilizado",
    unexplained: "Diferença sem explicação",
    unavailable: "Não foi possível consultar o saldo do provedor.",
    emptyHosts:
      "{{provider}} ficou sem crédito nos próprios hosts: {{hosts}}. Preço atual de entrada e saída por 1 milhão de tokens: {{prices}}. O nosso saldo está em ordem: escreva para {{provider}}.",
    exhausted: "O provedor está recusando chamadas porque sua cota acabou.",
    topUp:
      "Confira o saldo e o limite da chave da API. Recarregue ou aumente o limite se necessário.",
  },
  action: "O que fazer",
  buyers: "Compradores",
  paid: "Compras pagas",
  declined: "Recusas do banco",
  sincePaid: "Horas desde o último pagamento",
  margins: "Confira preços e cobranças dos provedores que mais pesam no custo.",
  spend: "Compare os gastos recentes do provedor com o registro de uso.",
  refunds: "Procure uma causa comum nos pedidos de reembolso.",
  disputes: "Abra os pagamentos contestados e confira os prazos de resposta.",
  cancellations:
    "Confira por que os períodos pagos terminaram, incluindo falhas na renovação e o fim de períodos pré-pagos.",
  billing: "Compare a fatura do provedor com o registro de uso.",
  checkout: "Confira o pagamento com cartão e os webhooks de pagamento.",
  checkoutDeclined:
    "Veja o que as compras pendentes têm em comum. Algumas tentativas chegaram ao banco.",
};
