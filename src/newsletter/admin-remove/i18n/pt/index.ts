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
};
