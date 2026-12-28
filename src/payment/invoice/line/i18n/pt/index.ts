import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    noCompany:
      "Conta de receita e dimensão analítica exigem um documento de uma empresa.",
    revenueAccount:
      "Escolha uma conta de receita ativa e movimentável desta empresa.",
    dimension: "Escolha um centro de custo ou projeto ativo desta empresa.",
    product: "Escolha um produto da lista desta empresa.",
    noPrice: "“{{item}}” ainda não tem preço. Digite um.",
    amount: "Confira a quantidade e o preço desta linha.",
  },
};
