import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Cancelar inscrição na newsletter",
  description: "Cancele a inscrição de um endereço sem enviar uma notificação.",
  failed: "Não foi possível cancelar a inscrição.",
  missing: "Inscrição não encontrada.",
  complete: "A verificação do cancelamento foi concluída.",
  email: "E-mail de quem assinou",
  emailRequired: "Informe o endereço de e-mail de quem assinou.",
  subscriptionId: "ID da inscrição",
  dryRun: "Simulação",
  dryRunHelp: "Confira o resultado do cancelamento sem alterar a inscrição.",
  wouldRemove: "A inscrição seria cancelada",
  removed: "Inscrição cancelada",
  widget: {
    check: "Verificar inscrição",
    checking: "Verificando inscrição…",
    confirm: "Cancelar inscrição",
    cancel: "Voltar",
    eligible: "É possível cancelar a inscrição deste e-mail",
    alreadyRemoved: "A inscrição deste e-mail já foi cancelada",
    confirmAddress:
      "Cancelar a inscrição de {{email}} sem enviar uma notificação?",
    verifyAgain:
      "Verifique este e-mail novamente antes de cancelar a inscrição.",
  },
};
