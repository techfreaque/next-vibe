import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Image",
    upscale: "Agrandissement",
    ai: "IA",
  },
  post: {
    title: "Agrandir une image",
    titleShort: "Agrandir",
    dynamicTitle: "Agrandissement {{scale}}x",
    dynamicTitleSize: "Agrandir en {{width}} x {{height}}",
    description:
      "Agrandit une image 2x ou 4x et affine les détails sans changer le contenu, ou à une taille exacte. Passe inputMediaUrl (une imageUrl de generate_image, une URL HTTP(S) absolue d'image ou un chemin de stockage ou d'import Cortex) et scale (2 ou 4, 2 par défaut). Pour une taille exacte, passe targetWidth et/ou targetHeight (jusqu'à 8192) : le plus petit facteur suffisant est utilisé, puis le résultat est redimensionné exactement (le centre reste, les bords sont rognés de façon égale si le format change ; un seul côté garde la forme). Une cible pas plus grande que l'image, c'est un simple redimensionnement : gratuit. format webp (par défaut), jpeg ou png. L'étape IA demande au moins 256x256 pixels. Renvoie imageUrl, width, height, appliedScale et creditCost. Copiez les chemins de fichier caractère par caractère depuis un imageUrl, videoUrl, audioUrl ou fileUrl affiché ; ne tapez ni ne reconstituez jamais un ID de fichier.",
    form: {
      title: "Agrandir une image",
      description: "Choisissez une image et un facteur",
    },
    inputMediaUrl: {
      label: "URL de l'image",
      description:
        "L'image à agrandir : un lien vers un fichier PNG, JPEG ou WebP, ou l'une de vos images générées.",
      placeholder: "https://",
      previewFailed:
        "L'aperçu n'a pas pu charger. Collez un lien direct vers un fichier image (PNG, JPEG ou WebP), pas une page web ni un lien de partage.",
    },
    scale: {
      label: "Facteur d'agrandissement",
      description:
        "2x double la largeur et la hauteur. 4x les quadruple ; les très grandes images sont plafonnées à environ 16 mégapixels.",
      x2: "2x",
      x4: "4x",
    },
    targetWidth: {
      label: "Largeur exacte",
      description:
        "Largeur finale en pixels. Laisse vide pour utiliser le facteur.",
    },
    targetHeight: {
      label: "Hauteur exacte",
      description: "Hauteur finale en pixels. Un seul côté garde la forme.",
    },
    format: {
      label: "Format de fichier",
      description:
        "Le PNG garde chaque pixel. Les fichiers WebP sont bien plus légers. Le JPEG s’ouvre partout.",
      options: {
        png: "PNG",
        webp: "WebP",
        jpeg: "JPEG",
      },
    },
    backButton: {
      label: "Retour",
    },
    submitButton: {
      label: "Agrandir l'image",
      loadingText: "Agrandissement...",
    },
    response: {
      imageUrl: "Image agrandie",
      creditCost: "Crédits utilisés",
      width: "Largeur en pixels",
      height: "Hauteur en pixels",
      appliedScale: "Facteur utilisé",
    },
    errors: {
      validation_failed: {
        title: "Vérifiez votre saisie",
        description: "Ajoutez l'URL d'une image et choisissez 2x ou 4x.",
      },
      network_error: {
        title: "Erreur réseau",
        description: "Impossible de joindre le service d'agrandissement.",
      },
      unauthorized: {
        title: "Connexion requise",
        description: "Connectez-vous pour agrandir des images.",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Vous n'avez pas l'autorisation d'utiliser cet outil.",
      },
      not_found: {
        title: "Image introuvable",
        description: "L'image est introuvable.",
      },
      server_error: {
        title: "Erreur serveur",
        description: "Un problème est survenu pendant l'agrandissement.",
      },
      unknown_error: {
        title: "Erreur inconnue",
        description: "L'image n'a pas pu être agrandie.",
      },
      unsaved_changes: {
        title: "Modifications non enregistrées",
        description: "Enregistrez d'abord vos modifications.",
      },
      conflict: {
        title: "Conflit",
        description: "Une autre requête a modifié cet élément en même temps.",
      },
      providerUnavailable:
        "L'agrandissement n'est pas disponible sur ce serveur pour le moment.",
      imageUnavailable:
        "L'image n'est pas disponible. Elle a été supprimée ou appartient à un chat que vous ne pouvez pas ouvrir. Utilisez une image de ce chat ou importez-la à nouveau.",
      imageUnreachable:
        "Impossible de télécharger l'image depuis {{host}} (statut {{status}}). Utilisez un lien direct vers le fichier image.",
      notAnImage: "Ce fichier n'est pas une image PNG, JPEG ou WebP.",
      tooSmall:
        "L'image fait {{width}}x{{height}} pixels. Il faut au moins 256x256 pour l'agrandir.",
      tooLarge: "Le fichier image dépasse {{limit}} Mo.",
      upscaleFailed: "L'image n'a pas pu être agrandie : {{error}}",
      contentRejected: "Le fournisseur a refusé cette image.",
      noImage:
        "Le fournisseur n'a renvoyé aucune image. Rien ne vous a été facturé.",
      resizeFailed:
        "L'image n'a pas pu être redimensionnée. Rien ne t'a été facturé.",
    },
    success: {
      title: "Image agrandie",
      description: "Votre image, plus grande et plus nette, est prête.",
    },
  },
  widget: {
    perImage: "{{amount}} crédits / image",
    size: "{{width}} x {{height}} px",
    download: "Télécharger",
    creating: "Agrandissement de votre image...",
    open: "Ouvrir en taille réelle",
  },
};
