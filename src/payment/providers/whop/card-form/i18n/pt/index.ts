import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Concluir o pagamento",
  back: "Voltar aos planos",
  loading: "Carregando o formulário de pagamento",
  failed: "O formulário de pagamento não carregou.",
  openHosted: "Pagar na página da Whop",
  pay: "Pagar {{price}}",
  paying: "Pagando…",
  perMonth: "{{price}} por mês, renova até você cancelar",
  perYear: "{{price}} por ano, renova até você cancelar",
  once: "{{price}} uma única vez",
  declined:
    "O pagamento não foi aprovado. Confira seus dados ou tente outro cartão.",
  endpointTitle: "Pagamento com cartão",
  description: "Paga um pedido aberto com os dados do formulário de pagamento",
  closed: "Este pedido está fechado. Escolha seu plano novamente.",
  signIn: "Entre na sua conta para pagar.",
  notStarted:
    "Não foi possível iniciar o pagamento. Nada foi cobrado. Tente novamente.",
  paid: "Pago",
};
