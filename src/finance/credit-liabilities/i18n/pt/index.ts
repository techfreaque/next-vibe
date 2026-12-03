import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Passivo de créditos de clientes",
  description:
    "Consulte o passivo contabilizado dos pacotes de créditos pagos vinculados a esta empresa.",
  tag: "Passivo de créditos",
  company: "Empresa",
  choose:
    "Escolha uma empresa para consultar o passivo de créditos contabilizado.",
  empty: "Nenhum lançamento vinculado de créditos pagos",
  account: "Conta contábil",
  currency: "Moeda",
  amount: "Saldo contabilizado",
  asOf: "Data de referência",
  reportDay: "Até {{date}} (UTC)",
  scope:
    "O relatório inclui apenas lançamentos vinculados de venda, reembolso, reconhecimento e estorno. Créditos em carteira e valores sem vínculo confirmado com a empresa ficam de fora.",
  ledgerScope:
    "Abra uma conta para ver todos os seus lançamentos, inclusive os que estão fora deste relatório.",
  supplierLink: "Consultar saldos pré-pagos com fornecedores",
  errors: {
    validation: {
      title: "Confira a empresa selecionada",
      description: "Selecione uma empresa ativa à qual você tenha acesso.",
    },
    forbidden: {
      title: "É preciso ter acesso à empresa",
      description: "Você não tem acesso a esta empresa.",
    },
    server: {
      title: "Não foi possível carregar o passivo de créditos",
      description: "Tente carregar o relatório novamente.",
    },
  },
};
