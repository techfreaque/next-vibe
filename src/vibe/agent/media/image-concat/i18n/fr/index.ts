import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Image",
    concat: "Assembler",
    ai: "IA",
  },
  post: {
    title: "Assembler des images",
    titleShort: "Assembler des images",
    dynamicTitle: "Assembler {{count}} images",
    description:
      "Réunis plusieurs images en une seule : côte à côte, empilées ou en grille. Gratuit.",
    aiDescription:
      "Assemble 2 à 12 images en une seule, dans l'ordre donné : côte à côte (layout horizontal, par défaut), empilées (vertical) ou en lignes et colonnes (grid, columns en option). Les images sont mises à la hauteur (horizontal, grid) ou à la largeur (vertical) de la plus petite ; rien n'est rogné. En option : gap en pixels (0-400) et background en #rrggbb, #rrggbbaa ou transparent (#000000 par défaut). format webp (par défaut), jpeg ou png. Passe imageUrls : les valeurs exactes d'imageUrl d'images créées ici ou importées par cet utilisateur (ou un lien https public ; les fichiers d'autres personnes sont refusés). Sans IA, gratuit. Le résultat sert d'inputMediaUrl unique pour generate_image. Renvoie imageUrl, width, height et imageCount. Copiez les chemins de fichier caractère par caractère depuis un imageUrl, videoUrl, audioUrl ou fileUrl affiché ; ne tapez ni ne reconstituez jamais un ID de fichier.",
    imageUrls: {
      label: "Images dans l'ordre",
      description:
        "Un lien d'image par ligne, la première à gauche ou en haut. Uniquement tes images : fichiers créés ou importés dans tes chats ou le studio. Un lien https public fonctionne aussi.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    layout: {
      label: "Disposition",
      description:
        "Côte à côte, empilées ou en grille. Toutes les images prennent la même hauteur (empilées : la même largeur).",
      options: {
        horizontal: "Côte à côte",
        vertical: "Empilées",
        grid: "Grille",
      },
    },
    columns: {
      label: "Colonnes de la grille",
      description:
        "Images par ligne dans la grille. Vide : la plus carrée possible (4 images = 2 x 2).",
    },
    gap: {
      label: "Espacement (px)",
      description: "Espace entre les images, de 0 à 400 pixels.",
    },
    background: {
      label: "Fond",
      description:
        "Choisissez #rgb, #rrggbb, #rrggbbaa ou transparent pour les espacements et les cases vides.",
      placeholder: "#000000",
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
      label: "Assembler les images",
      loadingText: "Assemblage...",
    },
    response: {
      imageUrl: "Image assemblée",
      width: "Largeur en pixels",
      height: "Hauteur en pixels",
      imageCount: "Images assemblées",
    },
    errors: {
      validation_failed: {
        title: "Vérifie tes images",
        description:
          "Indique 2 à 12 liens d'image et une disposition, un espacement et un fond valides.",
      },
      network_error: {
        title: "Erreur réseau",
        description: "Impossible de joindre le serveur.",
      },
      unauthorized: {
        title: "Connexion requise",
        description: "Connecte-toi pour assembler des images.",
      },
      forbidden: {
        title: "Non autorisé",
        description: "Tu n'as pas accès à cet outil.",
      },
      not_found: {
        title: "Image introuvable",
        description: "L'une des images n'existe pas ou ne t'appartient pas.",
      },
      server_error: {
        title: "Erreur serveur",
        description: "Un problème est survenu pendant l'assemblage.",
      },
      unknown_error: {
        title: "Erreur inconnue",
        description: "Les images n'ont pas pu être assemblées.",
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
        "Impossible d'ouvrir l'image {{position}}. Utilise l'imageUrl exacte d'une image créée ou importée ici.",
      notAnImage:
        "L'image {{position}} n'est pas un PNG, JPEG, WebP, GIF ou AVIF, ou dépasse {{megapixels}} mégapixels.",
      fileTooLarge: "L'image {{position}} dépasse {{limit}} Mo.",
      tooLarge:
        "Avec cet espacement, l'image assemblée devient trop grande. Réduis l'espacement ou le nombre d'images.",
      combineFailed: "Les images n'ont pas pu être assemblées. Réessaie.",
      storeFailed: "L'image assemblée n'a pas pu être enregistrée. Réessaie.",
    },
    success: {
      title: "Images assemblées",
      description: "Tes images ne forment plus qu'un seul fichier.",
    },
  },
  widget: {
    images: "{{count}} images",
    size: "{{width}} x {{height}} px",
    free: "Gratuit",
    download: "Télécharger",
    open: "Ouvrir en taille réelle",
    combining: "Assemblage de tes images...",
  },
};
