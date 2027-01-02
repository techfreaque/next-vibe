import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Vidéo",
    vision: "Vision",
    ai: "IA",
  },
  post: {
    title: "Décrire une vidéo",
    titleShort: "Décrire la vidéo",
    dynamicTitle: "Description : {{filename}}",
    description:
      "Découvrez en mots ce qui se passe dans une vidéo. Le modèle de vision de vos paramètres la regarde.",
    aiDescription:
      "Décrivez une vidéo avec le modèle de vision sélectionné dans vos paramètres. Copiez les chemins de fichier caractère par caractère depuis un imageUrl, videoUrl, audioUrl ou fileUrl affiché ; ne tapez ni ne reconstituez jamais un ID de fichier. Il n’accepte que fileUrl et context : il n’y a pas de champ model et un appel ne peut pas choisir un autre modèle.",
    fileUrl: {
      label: "URL de la vidéo",
      description:
        "Le fichier vidéo : une videoUrl ou le chemin d'une pièce jointe de cette discussion, ou un lien direct vers un fichier MP4 ou WebM. Une page qui affiche une vidéo (TikTok, YouTube, une publication) n'est pas un fichier.",
    },
    context: {
      label: "Contexte",
      description: "Contexte facultatif pour orienter la description",
      placeholder: "Décrivez cette vidéo en vous concentrant sur...",
    },
    submitButton: {
      label: "Décrire la vidéo",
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
        description: "Indiquez une URL de la vidéo valide",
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
        description: "La vidéo est introuvable",
      },
      server_error: {
        title: "Erreur serveur",
        description:
          "Une erreur inattendue s'est produite pendant la description de la vidéo",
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
      noVisionModel: "Aucun modèle de vision vidéo n'est configuré",
      inlineVideoSizeLimit:
        "La vidéo est trop volumineuse pour être envoyée au modèle de vision.",
      descriptionFailed: "Impossible de décrire la vidéo : {{error}}",
      contentRefused:
        "{{model}} a refusé de décrire cette vidéo. Ces modèles peuvent la décrire : {{models}}. Demandez à l'utilisateur d'en choisir un comme modèle vidéo, puis réessayez.",
      pickedModelUnavailable:
        "Votre modèle vidéo {{model}} n'est pas disponible ici pour l'instant. Ces modèles décrivent les vidéos : {{models}}. Choisissez-en un et réessayez.",
      insufficientCredits:
        "Crédits insuffisants. Solde : {{balance}}, requis : {{minimum}}",
      balanceCheckFailed: "Impossible de vérifier votre solde de crédits",
      unplayableVideo:
        "Ce fichier ne contient aucune image vidéo lisible (audio seul ou vidéo sans images), il ne peut donc pas être décrit. Envoie un MP4 ou un WebM avec de vraies images.",
      stillImageNotVideo:
        "Ce fichier est une image fixe, pas une vidéo. Pour les images, utilise describe_image.",
      webPageNotVideo:
        "Ce lien a renvoyé une page web, pas un fichier vidéo. Passe une URL directe MP4 ou WebM, ou demande à l'utilisateur d'envoyer la vidéo.",
      creditsFailed: "Impossible de déduire les crédits",
    },
    success: {
      title: "Vidéo décrite",
      description: "La vidéo a bien été décrite",
    },
  },
};
