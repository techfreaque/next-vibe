import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  parentalConsent:
    "Si eres menor de 16 años, necesitas el consentimiento de tu madre, padre o tutor legal para suscribirte al boletín.",
  heading: "Suscríbete al boletín",
  subheadingPublic:
    "Nuevos modelos sin censura y novedades del producto, sin spam.",
  subheadingLoggedIn:
    "Nuevos modelos sin censura y novedades del producto, sin spam.",
  bonusGuest:
    "Cuenta gratuita: {{freeCreditsSignedIn}} créditos al mes, {{freeCreditsMax}} con el boletín.",
  bonusGuestLink: "Regístrate gratis",
  bonusAccount:
    "Confirma tu correo electrónico: +{{bonusCredits}} créditos gratis, {{freeCreditsMax}} al mes en total.",
  emailPlaceholder: "tu@correo.com",
  invalidEmail: "Introduce una dirección de correo electrónico válida.",
  subscribe: "Suscribirme",
  alreadyIn: "Ya estás en la lista. Revisa tu bandeja de entrada.",
  success: "Ya casi está. Revisa tu bandeja de entrada para confirmar.",
  error: "No se pudo completar. Inténtalo de nuevo.",
  privacy: "Un clic para darte de baja en cualquier momento.",
  loggedInHint: "Lo enviaremos al correo de tu cuenta.",
  pending: {
    title: "Revisa tu bandeja de entrada para confirmar",
    bodyWithEmail: "Enviamos el enlace de confirmación a {{email}}.",
    body: "El enlace de confirmación está en tu bandeja de entrada.",
    bonus: "Con un clic activas +{{bonusCredits}} créditos gratis al mes.",
    resend: "Reenviar correo",
    resending: "Enviando…",
    resent: "Enviado. Revisa también la carpeta de spam si no aparece.",
  },
  subscribedNotice: {
    title: "Ya estás suscrito.",
    bonus:
      "+{{bonusCredits}} créditos gratis al mes ya están activos en tu cuenta.",
    body: "Recibirás nuevos modelos y novedades del producto en tu bandeja de entrada.",
    manage: "Gestionar o darse de baja",
  },
};
