import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Cancelar fatura em cripto",
  action: "Cancelar fatura",
  description:
    "Isso faz a fatura expirar no app. A NOWPayments ainda pode receber valores pelo link original. Qualquer pagamento tardio precisa de análise para reembolso.",
  transactionId: "ID da transação",
  userId: "ID da conta",
  success: "Fatura cancelada no app",
  error: "Não foi possível cancelar a fatura",
  unavailable:
    "Só é possível cancelar faturas da NOWPayments pendentes e sem pagamento.",
  adminRequired: "Só um administrador pode cancelar esta fatura.",
  retry: "Tente de novo em instantes.",
  refundReview:
    "Chegou um pagamento em cripto depois do prazo. Confira o depósito com a NOWPayments para avaliar o reembolso.",
};
