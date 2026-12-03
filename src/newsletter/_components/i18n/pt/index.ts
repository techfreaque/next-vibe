import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  parentalConsent:
    "Se você tem menos de 16 anos, precisa da autorização de um dos pais ou de um responsável legal para receber a newsletter.",
  heading: "Receba a newsletter",
  subheadingPublic: "Novos modelos sem censura e novidades do app. Sem spam.",
  subheadingLoggedIn: "Novos modelos sem censura e novidades do app. Sem spam.",
  bonusGuest:
    "Com uma conta grátis, você ganha {{freeCreditsSignedIn}} créditos por mês. Com a newsletter, o total sobe para {{freeCreditsMax}}.",
  bonusGuestLink: "Criar conta grátis",
  bonusAccount:
    "Confirme seu e-mail para ganhar +{{bonusCredits}} créditos grátis e chegar a {{freeCreditsMax}} por mês.",
  emailPlaceholder: "you@example.com",
  invalidEmail: "Informe um endereço de e-mail válido.",
  subscribe: "Quero receber",
  alreadyIn: "Você já está na lista. Fique de olho na caixa de entrada.",
  success: "Falta pouco. Abra sua caixa de entrada para confirmar.",
  error: "Não deu certo. Tente de novo.",
  privacy: "Para sair da lista, basta um clique. Você pode sair quando quiser.",
  loggedInHint: "Vamos enviar para o e-mail da sua conta.",
  pending: {
    title: "Confirme na sua caixa de entrada",
    bodyWithEmail: "Enviamos o link de confirmação para {{email}}.",
    body: "O link de confirmação está na sua caixa de entrada.",
    bonus:
      "Confirme com um clique e ganhe +{{bonusCredits}} créditos grátis por mês.",
    resend: "Reenviar e-mail",
    resending: "Enviando...",
    resent:
      "E-mail enviado. Se ele não chegar, confira também a pasta de spam.",
  },
  subscribedNotice: {
    title: "Inscrição confirmada",
    bonus: "Sua conta já recebe +{{bonusCredits}} créditos grátis por mês.",
    body: "Novos modelos e novidades do app vão direto para sua caixa de entrada.",
    manage: "Gerenciar ou cancelar inscrição",
  },
};
