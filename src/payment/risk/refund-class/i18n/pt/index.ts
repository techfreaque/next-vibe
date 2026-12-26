import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Marcar reembolso como protetor",
  description:
    "Reembolsos feitos no painel do provedor de pagamento contam como proteção contra fraude, não como reembolsos a clientes.",
  payments: "IDs de pagamento",
  reason: "Motivo interno",
  save: "Marcar como protetor",
  saved: "Reembolsos marcados como protetores.",
  marked: "Recém-marcados",
  alreadyMarked: "Já marcados",
  errors: {
    forbidden: "É necessário acesso de administrador.",
    missing: "Nenhum reembolso concluído para estes pagamentos.",
    validation:
      "Informe de 1 a 50 IDs de pagamento separados por espaços ou vírgulas e um motivo.",
    failed: "Não foi possível marcar os reembolsos.",
  },
};
