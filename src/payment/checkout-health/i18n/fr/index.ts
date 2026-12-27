import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Santé des paiements",
    titleShort: "Santé paiements",
    description:
      "Envoie une alerte quand le nombre de paiements non finalisés est inhabituel pour le prestataire et l’heure de la journée.",
    tag: "Paiements",
    container: {
      title: "Santé des paiements",
      description: "Paiements ouverts et encaissés, hors renouvellements",
    },
    fields: {
      dryRun: {
        label: "Simulation",
        description: "Montrer ce qui serait envoyé, sans mail",
      },
    },
    response: {
      checkoutsStarted: "Paiements ouverts (12 h)",
      checkoutsPaid: "Paiements encaissés (12 h)",
      hoursSinceLastPaid: "Heures depuis le dernier paiement encaissé",
      alertDelivery: "Alerte",
    },
    errors: {
      unauthorized: {
        title: "Non connecté",
        description: "Connectez-vous en admin pour lancer ce contrôle",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Seuls les admins peuvent lancer ce contrôle",
      },
      server: {
        title: "Erreur serveur",
        description: "Le contrôle n’a pas pu lire les paiements",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Un problème est survenu",
      },
      validation: {
        title: "Saisie invalide",
        description: "Vérifiez la valeur de simulation",
      },
    },
    success: {
      title: "Paiements contrôlés",
      description: "Paiements ouverts et encaissés comparés",
    },
  },
  task: {
    name: "Santé des paiements",
    description:
      "Toutes les 30 minutes : alerte quand les paiements ne passent plus",
  },
};
