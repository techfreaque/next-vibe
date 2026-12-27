import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  toolsUnavailable: {
    title: "Outils d’administration momentanément indisponibles",
    description: "Rechargez la page dans un instant.",
    reload: "Recharger la page",
  },
  pageRetry: {
    title: "La page met plus de temps que d’habitude",
    description: "Elle se recharge toute seule. Vous n’avez rien à faire.",
    reload: "Charger maintenant",
  },
  formNotSent: {
    title: "Votre formulaire n’a pas été envoyé",
    description:
      "La page n’avait pas fini de charger. Revenez en arrière pour retrouver votre saisie, ou rechargez la page et remplissez à nouveau le formulaire.",
    reload: "Recharger la page",
  },
};
