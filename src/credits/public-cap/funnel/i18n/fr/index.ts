import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    credits: "crédits",
    freeTier: "offre gratuite",
  },
  get: {
    title: "Encart de l'offre gratuite",
    titleShort: "Encart gratuit",
    description:
      "Votre situation sur l'offre gratuite en ce moment : la phase de cette heure, votre palier, sa limite quotidienne et la prochaine étape qui ajoute des crédits.",
    stage: "Phase de cette heure",
    nextSlotAt: "Prochain créneau horaire",
    tier: "Votre palier gratuit",
    prompt: "Prochaine étape",
    promptReason: "Pourquoi maintenant",
    freeAllowance: "Crédits gratuits par mois",
    freeLeft: "Crédits gratuits restants",
    dailyLimit: "Limite quotidienne aux heures de pointe",
    nextDailyLimit: "Limite quotidienne après la prochaine étape",
    notifyAvailable: "E-mail dès que la capacité revient",
    success: {
      title: "Situation de l'offre gratuite chargée",
      description: "Votre situation sur l'offre gratuite est à jour.",
    },
  },
  post: {
    title: "Événement d'encart gratuit",
    titleShort: "Événement d'encart",
    description:
      "Enregistre qu'un encart de l'offre gratuite a été affiché, utilisé ou fermé, ou programme un e-mail pour l'ouverture du prochain créneau horaire.",
    metric: {
      label: "Événement",
      description: "affiché, cliqué, fermé ou alerte",
    },
    stage: {
      label: "Phase",
      description: "La phase horaire pendant laquelle l'encart s'est affiché",
    },
    prompt: {
      label: "Encart",
      description: "signup, newsletter, plan ou slotFull",
    },
    clientEventId: "Identifiant de l’événement",
    recorded: "Enregistré",
    notifyAt: "Envoi de l'e-mail à",
    success: {
      title: "Enregistré",
      description: "L'événement a été enregistré.",
    },
  },
  errors: {
    notifyUnavailable:
      "Les alertes par e-mail demandent un compte avec une adresse où nous pouvons livrer.",
    validation: {
      title: "Requête invalide",
      description: "Vérifiez les valeurs d'événement, de phase et d'encart.",
    },
    network: {
      title: "Erreur réseau",
      description: "La connexion a été coupée. Réessayez.",
    },
    unauthorized: {
      title: "Non connecté",
      description: "Connectez-vous pour utiliser cette fonction.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Votre compte ne peut pas utiliser cette fonction.",
    },
    notFound: {
      title: "Introuvable",
      description: "Rien trouvé pour cette requête.",
    },
    server: {
      title: "Erreur serveur",
      description:
        "Impossible de charger ou d'enregistrer votre situation sur l'offre gratuite. Réessayez dans un instant.",
    },
  },
  prompt: {
    dismiss: "Fermer",
    used: "Ce mois-ci, vous avez utilisé {{used}} de vos {{allowance}} crédits gratuits.",
    busy: "Heure de pointe sur l'offre gratuite.",
    signup: {
      title:
        "Inscription gratuite : +{{bonus}} crédits par mois, chats sauvegardés",
      benefit:
        "Avec un compte, vous recevez {{bonus}} crédits de plus chaque mois et retrouvez vos chats sur tous vos appareils.",
      limited:
        "Heure de pointe : sans compte, c'est {{limit}} crédits gratuits par jour. Avec un compte gratuit, {{next}}.",
      cta: "Créer un compte gratuit",
    },
    newsletter: {
      title: "Confirmez la newsletter : +{{bonus}} crédits par mois",
      benefit:
        "La newsletter ajoute {{bonus}} crédits à votre compte chaque mois.",
      limited:
        "Heure de pointe : un compte a droit à {{limit}} crédits gratuits par jour. Avec la newsletter, {{next}}.",
      consent:
        "Inscrit {{email}}. Un clic dans l'e-mail confirme, un clic suffit pour se désinscrire.",
      cta: "Recevoir +{{bonus}} crédits",
      claiming: "Inscription...",
      pending: "Presque fini : cliquez sur le lien envoyé à {{email}}.",
    },
    plan: {
      title: "Starter : {{credits}} crédits par mois pour {{price}}",
      benefit:
        "Les crédits payants n'attendent jamais les limites de l'offre gratuite.",
      limited:
        "Heure de pointe : l'usage gratuit est plafonné à {{limit}} crédits par jour. Pas les crédits payants.",
      cta: "Passer à Starter",
    },
  },
  widget: {
    stage: {
      normal: "Normal",
      prompt: "Forte affluence",
      limited: "Limites quotidiennes actives",
      slotFull: "Cette heure est complète",
      exhausted: "Quota du jour épuisé",
    },
    tier: {
      guest: "Invité",
      account: "Compte",
      accountNewsletter: "Compte + newsletter",
    },
    nextSlot: "Prochain créneau {{time}}",
    none: "Rien à ajouter pour l'instant.",
  },
};
