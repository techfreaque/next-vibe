import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  parentalConsent:
    "Si vous avez moins de 16 ans, il vous faut l’accord d’un titulaire de consulta l’autorité parentale pour vous abonner à la newsletter.",
  heading: "Abonnez-vous à la newsletter",
  subheadingPublic:
    "Nouveaux modèles non censurés, nouveautés produit, zéro spam.",
  subheadingLoggedIn:
    "Nouveaux modèles non censurés, nouveautés produit, zéro spam.",
  bonusGuest:
    "Jusqu’à {{freeCreditsSignedIn}} crédits gratuits par mois avec un compte, ou {{freeCreditsMax}} avec le bonus de la newsletter.",
  bonusGuestLink: "Inscription gratuite",
  bonusAccount:
    "Les comptes éligibles peuvent recevoir {{bonusCredits}} crédits gratuits supplémentaires par mois avec une inscription confirmée, soit jusqu’à {{freeCreditsMax}} au total.",
  emailPlaceholder: "vous@exemple.fr",
  invalidEmail: "Saisissez une adresse e-mail valide.",
  subscribe: "S'abonner",
  success: "Presque fini. Consultez votre boîte de réception pour confirmer.",
  error: "Cela n'a pas fonctionné. Réessayez.",
  privacy: "Désabonnement en un clic, à tout moment.",
  loggedInHint: "Nous l'enverrons à l'e-mail de votre compte.",
  pending: {
    title: "Confirmez depuis votre boîte de réception",
    bodyWithEmail: "Le lien de confirmation a été envoyé à {{email}}.",
    body: "Le lien de confirmation vous attend dans votre boîte de réception.",
    bonus:
      "Les comptes éligibles peuvent recevoir {{bonusCredits}} crédits gratuits de plus par mois",
    resend: "Renvoyer l'e-mail",
    resending: "Envoi...",
    resent: "Envoyé. Vérifiez aussi vos spams s'il n'apparaît pas.",
  },
  subscribedNotice: {
    title: "Vous êtes abonné",
    body: "Les nouveaux modèles et les nouveautés produit arrivent dans votre boîte de réception.",
    manage: "Gérer ou se désabonner",
  },
};
