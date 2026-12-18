import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Image",
    crop: "Recadrer",
    ai: "IA",
  },
  post: {
    title: "Recadrer une image",
    titleShort: "Recadrer une image",
    dynamicTitle: "Recadrer en {{ratio}}",
    description:
      "Recadre et redimensionne une image, sans IA. Gratuit. Passe inputMediaUrl : l'imageUrl exacte d'une image créée ici ou importée par cet utilisateur (les liens externes sont refusés). Étapes facultatives, dans cet ordre : 1) découper une zone avec x, y (coin supérieur gauche, 0 par défaut), cropWidth et cropHeight en pixels de l'original. 2) aspectRatio en L:H (par ex. 9:16) et/ou targetWidth/targetHeight (jusqu'à 8192). fit décide comment la nouvelle forme est obtenue : crop (par défaut) rogne les bords de façon égale et garde le centre, pad fait tenir toute l'image et remplit le reste avec background (#rrggbb, #rrggbbaa ou transparent), stretch étire largeur et hauteur séparément. Un seul côté cible garde la forme. format webp (par défaut) ou png. Renvoie imageUrl, width, height, sourceWidth et sourceHeight. Copiez le chemin caractère par caractère depuis un imageUrl ou fileUrl affiché ; ne tapez ni ne reconstituez jamais un ID de fichier.",
    inputMediaUrl: {
      label: "Image",
      description:
        "Lien vers une de tes images : créée ou importée dans tes chats ou le studio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    x: {
      label: "Gauche (x)",
      description: "Pixels entre le bord gauche et la zone. 0 par défaut.",
    },
    y: {
      label: "Haut (y)",
      description: "Pixels entre le bord supérieur et la zone. 0 par défaut.",
    },
    cropWidth: {
      label: "Largeur de la zone",
      description: "Largeur de la zone en pixels de l'original.",
    },
    cropHeight: {
      label: "Hauteur de la zone",
      description: "Hauteur de la zone en pixels de l'original.",
    },
    aspectRatio: {
      label: "Format",
      description:
        "Nouvelle forme en largeur:hauteur, par exemple 9:16 ou 4:5.",
      placeholder: "9:16",
    },
    fit: {
      label: "Ajustement",
      description:
        "Comment obtenir la nouvelle forme : rogner les bords, ajouter des bandes ou étirer.",
      options: {
        crop: "Rogner les bords (centre gardé)",
        pad: "Ajouter des bandes",
        stretch: "Étirer",
      },
    },
    targetWidth: {
      label: "Largeur finale",
      description: "Largeur exacte en pixels. Seule, la hauteur suit la forme.",
    },
    targetHeight: {
      label: "Hauteur finale",
      description: "Hauteur exacte en pixels. Seule, la largeur suit la forme.",
    },
    background: {
      label: "Couleur des bandes",
      description:
        "Remplit les bandes avec fit pad : #rrggbb, #rrggbbaa ou transparent.",
      placeholder: "#000000",
    },
    format: {
      label: "Format de fichier",
      description:
        "Le PNG garde chaque pixel. Les fichiers WebP sont bien plus légers.",
      options: {
        png: "PNG",
        webp: "WebP",
      },
    },
    backButton: {
      label: "Retour",
    },
    submitButton: {
      label: "Recadrer l'image",
      loadingText: "Recadrage...",
    },
    response: {
      imageUrl: "Image recadrée",
      width: "Largeur en pixels",
      height: "Hauteur en pixels",
      sourceWidth: "Largeur d'origine",
      sourceHeight: "Hauteur d'origine",
    },
    errors: {
      validation_failed: {
        title: "Vérifie ta saisie",
        description:
          "Ajoute un lien d'image. Les tailles sont en pixels entiers, le format s'écrit comme 9:16.",
      },
      network_error: {
        title: "Erreur réseau",
        description: "Impossible de joindre le serveur.",
      },
      unauthorized: {
        title: "Connexion requise",
        description: "Connecte-toi pour recadrer des images.",
      },
      forbidden: {
        title: "Non autorisé",
        description: "Tu n'as pas accès à cet outil.",
      },
      not_found: {
        title: "Image introuvable",
        description: "L'image n'existe pas ou ne t'appartient pas.",
      },
      server_error: {
        title: "Erreur serveur",
        description: "Un problème est survenu pendant le recadrage.",
      },
      unknown_error: {
        title: "Erreur inconnue",
        description: "L'image n'a pas pu être recadrée.",
      },
      unsaved_changes: {
        title: "Modifications non enregistrées",
        description: "Enregistre d'abord tes modifications.",
      },
      conflict: {
        title: "Conflit",
        description: "Une autre requête a modifié ceci au même moment.",
      },
      imageUnavailable:
        "Impossible d'ouvrir l'image. Utilise l'imageUrl exacte d'une image créée ou importée ici.",
      imageNotStoredHere:
        "Impossible d’ouvrir l’image : aucun fichier avec cet ID n’est enregistré dans ce chat. Vos images enregistrées ici, de la plus récente à la plus ancienne :\n{{files}}\nCopiez l’un de ces chemins à l’identique.",
      notAnImage:
        "Ce fichier n'est pas une image PNG, JPEG, WebP, GIF ou AVIF, ou dépasse {{megapixels}} mégapixels.",
      fileTooLarge: "L'image dépasse {{limit}} Mo.",
      badRatio:
        "{{ratio}} n'est pas un format. Écris-le en largeur:hauteur, par exemple 9:16.",
      boxIncomplete:
        "Une zone de recadrage demande cropWidth et cropHeight (x et y valent 0 par défaut).",
      boxOutside:
        "La zone dépasse le bord de l'image. L'image fait {{width}} x {{height}} pixels : x + cropWidth et y + cropHeight doivent rester dedans.",
      ratioConflict:
        "targetWidth et targetHeight donnent une autre forme que aspectRatio. Envoie l'un ou l'autre, ou des valeurs qui concordent.",
      tooLarge:
        "Le résultat dépasserait {{limit}} pixels sur un côté. L'image fait {{width}} x {{height}} pixels.",
      cropFailed: "L'image n'a pas pu être recadrée. Réessaie.",
      storeFailed: "L'image recadrée n'a pas pu être enregistrée. Réessaie.",
    },
    success: {
      title: "Image recadrée",
      description: "Ton image recadrée est prête.",
    },
  },
  widget: {
    size: "{{width}} x {{height}} px",
    from: "depuis {{width}} x {{height}} px",
    free: "Gratuit",
    download: "Télécharger",
    open: "Ouvrir en taille réelle",
    cropping: "Recadrage de ton image...",
  },
};
