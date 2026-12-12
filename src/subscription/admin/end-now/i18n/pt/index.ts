import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Encerrar a assinatura agora",
  action: "Encerrar agora",
  description:
    "Encerre uma assinatura após o reembolso integral ou uma contestação do pagamento.",
  confirm:
    "O cliente perde o acesso na hora. As cobranças recorrentes desta assinatura serão interrompidas.",
  subscriptionId: "ID da assinatura",
  paymentId: "ID do pagamento",
  endedAt: "Data de encerramento",
  ended: "Assinatura encerrada",
  errors: {
    unauthorized: "Entre para continuar.",
    forbidden: "Somente um administrador pode encerrar esta assinatura.",
    validation: "Informe IDs válidos para a assinatura e o pagamento.",
    notFound: "Assinatura não encontrada.",
    conflict:
      "Este pagamento já não permite encerrar a assinatura. Atualize a lista e confira o último pagamento.",
    server: "Não foi possível encerrar a assinatura.",
    provider:
      "O provedor de pagamentos não conseguiu confirmar o cancelamento.",
    unsaved: "As alterações ainda não foram salvas.",
  },
};
