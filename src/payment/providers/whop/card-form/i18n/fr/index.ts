import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Finaliser le paiement",
  back: "Retour aux forfaits",
  loading: "Chargement du formulaire de paiement",
  failed: "Le formulaire de paiement ne s’est pas chargé.",
  openHosted: "Payer sur la page de Whop",
  pay: "Payer {{price}}",
  paying: "Paiement en cours…",
  perMonth: "{{price}} par mois, renouvelé jusqu’à résiliation",
  perYear: "{{price}} par an, renouvelé jusqu’à résiliation",
  once: "{{price}} en une fois",
  declined:
    "Le paiement n’est pas passé. Vérifiez vos informations ou essayez une autre carte.",
  endpointTitle: "Paiement par carte",
  description: "Règle une commande ouverte avec les informations du formulaire",
  closed: "Cette commande est fermée. Choisissez à nouveau votre forfait.",
  signIn: "Connectez-vous pour payer.",
  notStarted:
    "Le paiement n’a pas pu démarrer. Rien n’a été débité. Réessayez.",
  paid: "Payé",
};
