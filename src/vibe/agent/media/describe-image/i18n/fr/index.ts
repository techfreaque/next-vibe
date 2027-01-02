import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Image",
    vision: "Vision",
    ai: "IA",
  },
  post: {
    title: "Décrire une image",
    titleShort: "Décrire l'image",
    dynamicTitle: "Description : {{filename}}",
    description:
      "Découvrez en mots ce que montre une image. Le modèle de vision de vos paramètres la regarde.",
    aiDescription:
      "Décrivez une image avec le modèle de vision sélectionné dans vos paramètres. Copiez les chemins de fichier caractère par caractère depuis un imageUrl, videoUrl, audioUrl ou fileUrl affiché ; ne tapez ni ne reconstituez jamais un ID de fichier. Il n’accepte que fileUrl et context : il n’y a pas de champ model et un appel ne peut pas choisir un autre modèle.",
    fileUrl: {
      label: "URL de l'image",
      description:
        "URL ou chemin obligatoire de l'image. Copiez exactement le chemin de pièce jointe, le chemin Cortex, imageUrl ou l'URL HTTP(S) directe de l'image (pas une page web) ; n'appelez pas describe_image sans lien d'image.",
    },
    context: {
      label: "Contexte",
      description: "Contexte facultatif pour orienter la description",
      placeholder: "Décrivez cette image en vous concentrant sur...",
    },
    submitButton: {
      label: "Décrire l'image",
      loadingText: "Description...",
    },
    response: {
      text: "Description",
      model: "Modèle utilisé",
      creditCost: "Crédits utilisés",
    },
    errors: {
      validation_failed: {
        title: "Erreur de validation",
        description:
          "Importez l’image ou fournissez un lien direct vers une image accessible au public.",
      },
      network_error: {
        title: "Erreur réseau",
        description: "Impossible de joindre le service de vision",
      },
      unauthorized: {
        title: "Non autorisé",
        description: "Connectez-vous pour utiliser cette fonctionnalité",
      },
      forbidden: {
        title: "Accès refusé",
        description:
          "Vous n'avez pas la permission d'utiliser cette fonctionnalité",
      },
      not_found: {
        title: "Introuvable",
        description: "L'image est introuvable",
      },
      remoteDownloadTimedOut:
        "Le téléchargement de l’image a dépassé le délai imparti. Téléverse l’image ou envoie un autre lien direct vers le fichier d’origine.",
      server_error: {
        title: "Erreur serveur",
        description:
          "Une erreur inattendue s'est produite pendant la description de l'image",
      },
      unknown_error: {
        title: "Erreur inconnue",
        description: "Une erreur inconnue s'est produite",
      },
      unsaved_changes: {
        title: "Modifications non enregistrées",
        description:
          "Enregistrez vos modifications avant de lancer la description",
      },
      conflict: {
        title: "Conflit",
        description: "Un conflit s'est produit",
      },
      noVisionModel: "Aucun modèle de vision d'image n'est configuré",
      descriptionFailed: "Impossible de décrire l'image : {{error}}",
      contentRefused:
        "{{model}} a refusé de décrire cette image. Ces modèles peuvent la décrire : {{models}}. Demandez à l'utilisateur d'en choisir un comme modèle d'image, puis réessayez.",
      pickedModelUnavailable:
        "Votre modèle d'image {{model}} n'est pas disponible ici pour l'instant. Ces modèles décrivent les images : {{models}}. Choisissez-en un et réessayez.",
      insufficientCredits:
        "Crédits insuffisants. Solde : {{balance}}, requis : {{minimum}}",
      balanceCheckFailed: "Impossible de vérifier votre solde de crédits",
      creditsFailed: "Impossible de déduire les crédits",
    },
    success: {
      title: "Image décrite",
      description: "L'image a bien été décrite",
    },
  },
};
