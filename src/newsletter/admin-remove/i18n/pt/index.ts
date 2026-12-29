import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Cancelar a inscrição de um assinante",
  description:
    "Digite um e-mail para localizar a inscrição. O cancelamento não envia nenhuma notificação.",
  failed: "Não foi possível cancelar a inscrição.",
  missing:
    "Não encontramos nenhuma inscrição para este e-mail. Confira o endereço e tente novamente.",
  complete: "A verificação do cancelamento foi concluída.",
  email: "E-mail de quem assinou",
  emailRequired: "Informe o endereço de e-mail de quem assinou.",
  subscriptionId: "ID da inscrição",
  dryRun: "Simulação",
  dryRunHelp: "Confira o resultado do cancelamento sem alterar a inscrição.",
  wouldRemove: "A inscrição seria cancelada",
  removed: "Inscrição cancelada",
  widget: {
    match: "Inscrição encontrada",
    name: "Nome",
    removing: "Cancelando inscrição…",
    check: "Buscar inscrição",
    checking: "Verificando inscrição…",
    confirm: "Cancelar inscrição",
    cancel: "Voltar",
    eligible: "Confira o endereço antes de cancelar a inscrição.",
    alreadyRemoved: "A inscrição deste e-mail já foi cancelada",
    confirmAddress:
      "Cancelar a inscrição de {{email}} sem enviar uma notificação?",
    verifyAgain:
      "Verifique este e-mail novamente antes de cancelar a inscrição.",
  },
};
