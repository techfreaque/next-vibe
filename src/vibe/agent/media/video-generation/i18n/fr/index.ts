import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Vidéo",
    generation: "Génération",
    ai: "IA",
  },
  post: {
    capabilities: {
      textOnly: "Texte seul",
      startFrame: "Image de départ",
      startEndFrame: "Image de départ et de fin",
      startFrameRequired: "Image de départ requise",
      guideImages: "Images de référence",
      sourceVideo: "Modifie une vidéo",
      audio: "Piste audio",
      maxSeconds: "Jusqu'à {{seconds}} s",
      uncensored: "Non censuré",
      open: "Modération légère",
      mainstream: "Modéré",
      removeFrames: "Retirer les images",
      textOnlyWithImage:
        "{{model}} n'accepte que du texte. Retirez l'image ou choisissez un modèle qui accepte une image de départ.",
      noEndFrameWithImage:
        "{{model}} n'accepte pas d'image de fin. Retirez-la ou choisissez un modèle avec image de départ et de fin.",
    },
    title: "Générer une vidéo",
    titleShort: "Générer une vidéo",
    dynamicTitle: "Vidéo : {{prompt}}",
    description:
      "Utilise l’id exact renvoyé par models (modelType=video). Laisse model vide pour utiliser ton modèle par défaut. Génère une vidéo à partir d'un prompt texte. Utilisez l'outil models (modelType=video) pour voir tous les modèles vidéo et leurs capacités : supportedDurations (durées de clip valides en secondes), supportedAspectRatios, supportedFrameImages (first_frame/last_frame = prise en charge de l'image vers vidéo). Passez frameReferences pour orienter la vidéo : le rôle 'first' fixe l'image d'ouverture et le rôle 'last' l'image de fin ; les deux DOIVENT être des URL d'images (uniquement sur les modèles qui prennent en charge last_frame). Le rôle 'reference' (ou aucun rôle) fournit une image, un audio ou une vidéo de guidage. Passez negativePrompt sur les modèles qui le prennent en charge. Renvoie videoUrl. Copiez les chemins de fichier caractère par caractère depuis un imageUrl, videoUrl, audioUrl ou fileUrl affiché ; ne tapez ni ne reconstituez jamais un ID de fichier.",
    form: {
      title: "Génération vidéo",
      description: "Saisissez un prompt pour générer une vidéo",
    },
    prompt: {
      label: "Prompt",
      description: "Décrivez la vidéo que vous voulez générer",
      placeholder:
        "Un plan cinématographique d'un lac de montagne au coucher du soleil...",
    },
    model: {
      label: "Modèle",
      description:
        "Id du modèle vidéo. Laissez vide pour le défaut de l'utilisateur. Utilisez l'outil models (modelType=video) pour parcourir les modèles et leurs capacités.",
    },
    duration: {
      label: "Durée",
      description: "Durée du clip vidéo généré",
      short: "Court (~5 s)",
      medium: "Moyen (~10 s)",
      long: "Long (~15 s)",
    },
    aspectRatio: {
      label: "Format",
      description:
        'Format de la vidéo. Laissez vide pour le réglage par défaut du Studio ; "auto" n\'en envoie aucun et le modèle décide.',
    },
    resolution: {
      label: "Résolution",
      description: "Résolution de la vidéo",
    },
    frameReferences: {
      label: "Images de référence",
      description:
        "Chaque référence suit le format { url, role }. Indiquez des URL directes de fichiers multimédias, des chemins de pièces jointes du chat ou des chemins de fichiers envoyés dans Cortex, pas des liens de pages web. Copiez l’URL ou le chemin complet à l’identique : un simple nom de fichier ne constitue pas un lien. Utilisez une URL d’image avec 'first' pour l’image d’ouverture ou 'last' pour celle de fin. Vérifiez le champ supportedFrameImages du modèle choisi dans models (modelType=video). Utilisez 'reference' ou laissez le rôle vide pour fournir une image, un fichier audio ou une vidéo de référence. Pour l’audio ou la vidéo, le champ inputs doit contenir 'audio' ou 'video', respectivement.",
      placeholder: "https://example.com/first-frame.jpg",
    },
    negativePrompt: {
      label: "Prompt négatif",
      description:
        "Ce qu'il faut exclure de la vidéo. Envoyé uniquement aux modèles qui acceptent negative_prompt ou negativePrompt, ignoré sinon.",
      placeholder: "flou, basse qualité, déformé...",
    },

    download: "Télécharger",
    generatingNote: "La génération d'une vidéo peut prendre 1 à 3 minutes",
    backButton: {
      label: "Retour",
    },
    submitButton: {
      text: "Générer la vidéo",
      label: "Générer la vidéo",
      loadingText: "Génération...",
    },
    response: {
      videoUrl: "URL de la vidéo générée",
      creditCost: "Crédits utilisés",
      durationSeconds: "Durée en secondes",
      jobId: "ID de la tâche asynchrone",
    },
    errors: {
      promptTooLong:
        "{{model}} accepte des prompts de {{limit}} caractères maximum. Le tien en compte {{length}}. Raccourcis-le ou choisis un modèle avec une limite plus haute.",
      referenceNotImage:
        "Le lien vers {{host}} ouvre une page web, pas un fichier image. Utilise un lien direct vers l'image (clic droit, copier l'adresse de l'image) ou importe l'image.",
      referenceUnreachable:
        "Le lien d'image vers {{host}} ne se charge pas (HTTP {{status}}). Vérifie le lien ou importe l'image. Rien ne t'a été facturé.",
      modelDiscontinued:
        "{{model}} a été retiré par son fournisseur et ne génère plus rien. Choisis un autre modèle vidéo. Rien ne t'a été facturé.",
      referenceStagingFailed:
        "Le fournisseur vidéo n'a pas pu recevoir l'image d'entrée. Réessaie ou choisis un autre modèle vidéo. Rien ne t'a été facturé.",
      referenceUnavailable:
        "L'image d'entrée n'est pas disponible. Elle a été supprimée, ou elle appartient à une discussion que vous ne pouvez pas ouvrir. Utilisez une image de cette discussion ou renvoyez-la.",
      validation_failed: {
        title: "Erreur de validation",
        description: "Vérifiez votre prompt et vos réglages",
      },
      network_error: {
        title: "Erreur réseau",
        description: "Impossible de joindre le service de génération vidéo",
      },
      unauthorized: {
        title: "Non autorisé",
        description: "Connectez-vous pour générer des vidéos",
      },
      forbidden: {
        title: "Accès refusé",
        description:
          "Vous n'avez pas la permission d'utiliser cette fonctionnalité",
      },
      not_found: {
        title: "Introuvable",
        description: "Le modèle demandé est introuvable",
      },
      server_error: {
        title: "Erreur serveur",
        description:
          "Une erreur inattendue s'est produite pendant la génération vidéo",
      },
      unknown_error: {
        title: "Erreur inconnue",
        description: "Une erreur inconnue s'est produite",
      },
      unsaved_changes: {
        title: "Modifications non enregistrées",
        description: "Enregistrez vos modifications avant de générer",
      },
      conflict: {
        title: "Conflit",
        description: "Un conflit s'est produit pendant la génération vidéo",
      },
      notAVideoModel:
        "Le modèle choisi ne génère pas de vidéos. Choisissez un modèle vidéo.",
      notConfigured:
        "{{label}} n'est pas configuré. Ajoutez {{envKey}} à votre fichier .env. Obtenez votre clé sur {{url}}",
      providerUnsupported: "{{label}} n'est pas encore pris en charge",
      pickedModelUnavailable:
        "{{model}} ne peut pas créer de vidéos pour le moment : aucun fournisseur ne le propose. Modèles disponibles : {{models}}. Choisissez-en un et réessayez.",
      modelUnavailable:
        "Ce modèle est temporairement indisponible. Choisissez-en un autre.",
      insufficientCredits:
        "Crédits insuffisants. Solde : {{balance}}, requis : {{minimum}}",
      balanceCheckFailed: "Impossible de vérifier votre solde de crédits",
      unsupportedDuration:
        "Le modèle {{model}} ne prend pas en charge la durée {{duration}}. Durées prises en charge : {{supported}}",
      unsupportedAspectRatio:
        "Le modèle {{model}} ne prend pas en charge le format {{aspectRatio}}. Formats pris en charge : {{supported}}",
      unsupportedResolution:
        "Le modèle {{model}} ne prend pas en charge la résolution {{resolution}}. Résolutions prises en charge : {{supported}}",
      generationFailed: "Échec de la génération vidéo : {{error}}",
      providerError: "Erreur du fournisseur vidéo : {{error}}",
      noVideoUrl: "Le fournisseur n'a renvoyé aucune URL de vidéo",
      generationFailedUnknown:
        "La génération vidéo a échoué et le fournisseur n'a donné aucune raison",
      providerErrorUnknown:
        "Le fournisseur vidéo a échoué sans message d'erreur",
      nonJsonResponse:
        "Le fournisseur vidéo a renvoyé une réponse non JSON (HTTP {{status}}) : {{body}}",
      providerHttpError:
        "Le fournisseur vidéo a renvoyé HTTP {{status}} : {{body}}",
      jobFailedStatus:
        "La tâche vidéo s'est terminée avec le statut : {{status}}",
      requestAborted: "La génération vidéo a été interrompue",
      requestTimedOut: "Délai dépassé en attendant la génération vidéo",
      providerPolicyRefused:
        "Le fournisseur vidéo a refusé la demande en vertu de ses règles de contenu. Aucun crédit n’a été débité.",
      providerPolicyRefusedTool:
        "Le fournisseur vidéo a refusé la demande en vertu de ses règles de contenu. Aucun crédit n’a été débité. Explique le refus à la personne. Attends qu’elle indique quoi changer avant de réessayer.",
      contentRejected:
        "Le filtre de contenu du fournisseur vidéo a refusé ce prompt : {{error}}. Ce modèle refusera de nouveau le même prompt, ne le renvoyez donc pas tel quel. Modèles moins filtrés : {{models}}. Proposez-en un à l'utilisateur ou reformulez le prompt. Rien ne vous a été facturé.",
      contentRejectedNoAlternative:
        "Le filtre de contenu du fournisseur vidéo a refusé ce prompt : {{error}}. Ce modèle refusera de nouveau le même prompt, ne le renvoyez donc pas tel quel. Reformulez le prompt. Rien ne vous a été facturé.",
      providerAccountUnavailable:
        "Ce modèle est indisponible pour le moment à cause d'un problème de notre côté. Choisissez un autre modèle ou réessayez plus tard. Aucun crédit n'a été débité.",
      providerOutage:
        "Le fournisseur vidéo est en panne ou surchargé en ce moment : {{error}}. C'est une panne, pas un refus. Réessayez dans une minute ou choisissez un autre modèle. Rien ne vous a été facturé.",
      consentRequired:
        "Le fournisseur vidéo exige un consentement pour les visages réels de l'image : {{error}}. Utilisez une image sans visage réel ou choisissez un autre modèle vidéo. Rien ne vous a été facturé.",
      storageFailed:
        "La vidéo a été générée mais n'a pas pu être enregistrée. Rien ne vous a été facturé. Réessayez.",
      creditsFailed: "Impossible de déduire les crédits de la génération vidéo",
      referenceImagesUnsupported:
        "{{model}} n'accepte qu'une image, qui ouvre la vidéo. Envoyez une seule image ou choisissez un modèle vidéo qui en prend plusieurs. Rien ne vous a été facturé.",
      audioReferenceUnsupported:
        "{{model}} ne prend pas en charge les fichiers audio de référence. Consultez inputs dans models (modelType=video) et choisissez un modèle qui accepte 'audio', ou retirez le fichier audio. Rien ne vous a été facturé.",
      videoReferenceUnsupported:
        "{{model}} ne prend pas en charge les vidéos de référence. Consultez inputs dans models (modelType=video) et choisissez un modèle qui accepte 'video', ou retirez la vidéo de référence. Rien ne vous a été facturé.",
      imageRequiredForModel:
        "{{model}} anime une image. Ajoutez une image de départ, puis relancez la génération.",
      inputMediaRequired:
        "Ce modèle exige une URL d'image en entrée. Collez le lien d'une image pour l'animer.",
      imageInputUnsupported:
        "Le modèle vidéo {{model}} a refusé l'image. Choisissez un modèle qui accepte une image de départ (le paramètre model de generate_video indique ce que chaque modèle accepte), ou retirez l'image.",
      modelTextOnly:
        "{{model}} n'accepte que du texte, pas d'image de départ. Modèles qui acceptent une image de départ : {{models}}. Retirez l'image ou choisissez l'un d'eux. Rien ne vous a été facturé.",
      modelNoEndFrame:
        "{{model}} accepte une image de départ, mais pas d'image de fin. Modèles avec image de départ et de fin : {{models}}. Retirez l'image de fin ou choisissez l'un d'eux. Rien ne vous a été facturé.",
    },
    success: {
      title: "Vidéo générée",
      description: "Votre vidéo a bien été générée",
    },
  },
};
