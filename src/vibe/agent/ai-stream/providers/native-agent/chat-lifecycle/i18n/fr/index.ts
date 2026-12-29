import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  steerUnknown:
    "L’agent local a peut-être reçu ce message. Vérifiez la conversation avant de le renvoyer.",
  steerUnavailable:
    "L’agent local ne peut pas recevoir ce message pour le moment. Attendez la fin de la réponse.",
  steerConflict: "Cet identifiant correspond déjà à un autre message.",
  cancelUnknown:
    "L’agent local a peut-être reçu la demande d’arrêt. Vérifiez la conversation avant de réessayer.",
  cancelUnavailable:
    "Impossible de joindre l’agent local pour arrêter la réponse.",
  lost: "La connexion à l’agent local a été coupée. Le texte déjà généré a été enregistré.",
};
